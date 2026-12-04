import {thumbnailOriginalPath} from "../app/lib/responsive-thumbnails";
/** Cloudflare Worker entry point for the vinext-starter template. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import handler from "vinext/server/app-router-entry";
import { isRetiredLegacyPath, resolveLegacyRedirect } from "../app/lib/legacy-redirects";
import { accessTokenFrom, verifyAccessJwt } from "../app/lib/access-jwt";
import { DEFAULT_MEDIA_COLLECTIONS, type ManagedMediaItem, type MediaCollectionId } from "../app/lib/media-collections";
import { applyTetProductImages } from "../app/lib/product-theme";
import {handleLimitedFreeToolRequest} from "../app/lib/free-tools-api";
import { SITE_CONTENT_KEY, isValidSiteContent } from "../app/lib/site-content";

interface Env {
  MUSE_FREE_TOOLS_ORIGIN?: string;
  MUSE_VINPRINT_KEY?: string;
  ASSETS?: Fetcher;
  DB: D1Database;
  HERO_IMAGES?: R2Bucket;
  ADMIN_EMAIL?: string;
  IMAGES?: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

async function isAdminRequest(request: Request, env: Env) {
  const url = new URL(request.url);
  if (url.hostname === "127.0.0.1" || url.hostname === "localhost") return true;

  // Chỉ tin email nằm trong JWT do Cloudflare Access ký đúng ứng dụng "VinPrint Admin".
  const email = await verifyAccessJwt(accessTokenFrom(request));
  const allowedEmail = env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(email && (!allowedEmail || email === allowedEmail));
}

function normalizeManagedImagePath(value: string | null) {
  if (!value || !value.startsWith("/images/") || value.includes("..")) return null;
  return /^\/images\/[a-zA-Z0-9/_\-.]+\.(?:png|jpe?g|webp|avif)$/i.test(value) ? value : null;
}

const managedImageTypes = new Set(["image/png", "image/jpeg", "image/webp", "image/avif"]);
const maxManagedImageSize = 8 * 1024 * 1024;
const managedVideoTypes = new Set(["video/mp4", "video/webm"]);
const managedVideoSlots = new Set(["hero-showcase", "hot-product-showcase", "print-process", "customer-review"]);
const maxManagedVideoSize = 95 * 1024 * 1024;
const managedCollectionMediaTypes = new Set(["image/png", "image/jpeg", "image/webp", "image/avif", "image/gif", "video/mp4", "video/webm"]);
const managedCollectionIds = new Set(Object.keys(DEFAULT_MEDIA_COLLECTIONS));
const maxManagedCollectionImageSize = 12 * 1024 * 1024;
let cachedOverridePaths: Set<string> | null = null;
let overridePathsExpireAt = 0;

async function getOverridePaths(bucket: R2Bucket, force = false) {
  if (!force && cachedOverridePaths && Date.now() < overridePathsExpireAt) return cachedOverridePaths;
  const listed = await bucket.list({ prefix: "overrides/images/", limit: 1000 });
  cachedOverridePaths = new Set(listed.objects.map((object) => object.key));
  overridePathsExpireAt = Date.now() + 60_000;
  return cachedOverridePaths;
}

async function getManagedImageOverride(pathname: string, bucket?: R2Bucket) {
  if (!bucket) return null;
  // Derived previews always follow the source poster when an admin replaces it.
  if (pathname.startsWith("/images/pricing/thumbs/")) pathname = pathname.replace("/pricing/thumbs/", "/pricing/");
  pathname=thumbnailOriginalPath(pathname)||pathname;
  const objectKey = `overrides${pathname}`;
  const overridePaths = await getOverridePaths(bucket);
  if (!overridePaths.has(objectKey)) return null;

  const object = await bucket.get(objectKey);
  if (!object) {
    overridePaths.delete(objectKey);
    return null;
  }

  return new Response(object.body, {
    headers: {
      "cache-control": "no-store",
      "content-type": object.httpMetadata?.contentType || "image/png",
      etag: object.httpEtag,
    },
  });
}

function withNoStore(response: Response) {
  const headers = new Headers(response.headers);
  headers.set("cache-control", "no-store");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function normalizeManagedVideoSlot(value: string | null) {
  return value && managedVideoSlots.has(value) ? value : null;
}

function resolveByteRange(rangeHeader: string | null | undefined, totalSize: number) {
  const match = rangeHeader?.match(/^bytes=(\d*)-(\d*)$/i);
  if (!match) return null;
  if (match[1]) {
    const offset = Math.min(Number(match[1]), Math.max(0, totalSize - 1));
    const end = match[2] ? Math.min(Number(match[2]), totalSize - 1) : totalSize - 1;
    return { offset, length: Math.max(0, end - offset + 1) };
  }
  const suffix = Math.min(Number(match[2] || 0), totalSize);
  return { offset: Math.max(0, totalSize - suffix), length: suffix };
}

async function getManagedVideo(slot: string, bucket?: R2Bucket, rangeHeader?: string | null) {
  if (!bucket) return null;
  const rangeHeaders = rangeHeader ? new Headers({ range: rangeHeader }) : undefined;
  const object = await bucket.get(`overrides/videos/${slot}`, rangeHeaders ? { range: rangeHeaders } : undefined);
  if (!object) return null;
  const headers = new Headers({
    "accept-ranges": "bytes",
    "cache-control": "no-store",
    "content-type": object.httpMetadata?.contentType || "video/mp4",
    etag: object.httpEtag,
  });
  let status = 200;
  let responseLength = object.size;
  const responseRange = object.range ? resolveByteRange(rangeHeader, object.size) : null;
  if (responseRange) {
    const { offset, length } = responseRange;
    headers.set("content-range", `bytes ${offset}-${Math.max(offset, offset + length - 1)}/${object.size}`);
    responseLength = length;
    status = 206;
  }
  headers.set("content-length", String(responseLength));
  return new Response(object.body, {
    status,
    headers,
  });
}

function normalizeMediaCollection(value: string | null) {
  return value && managedCollectionIds.has(value) ? value as MediaCollectionId : null;
}

function normalizeMediaItemId(value: string | null) {
  // Cho phép id ngắn như "hot-1" (mẫu mặc định) tới id dài "media-<uuid>".
  return value && /^[a-z0-9][a-z0-9-]{2,80}$/i.test(value) ? value : null;
}

async function getMediaCollection(collection: MediaCollectionId, bucket: R2Bucket) {
  const manifest = await bucket.get(`collections/manifests/${collection}.json`);
  if (!manifest) return DEFAULT_MEDIA_COLLECTIONS[collection].map((item) => ({ ...item }));
  try {
    const items = await manifest.json<ManagedMediaItem[]>();
    return Array.isArray(items) ? items.filter((item) => item && typeof item.id === "string" && typeof item.src === "string") : [];
  } catch {
    return DEFAULT_MEDIA_COLLECTIONS[collection].map((item) => ({ ...item }));
  }
}

async function saveMediaCollection(collection: MediaCollectionId, items: ManagedMediaItem[], bucket: R2Bucket) {
  await bucket.put(`collections/manifests/${collection}.json`, JSON.stringify(items), {
    httpMetadata: { contentType: "application/json", cacheControl: "no-store" },
  });
}

async function getCollectionMedia(collection: MediaCollectionId, id: string, bucket?: R2Bucket, rangeHeader?: string | null) {
  if (!bucket) return null;
  const rangeHeaders = rangeHeader ? new Headers({ range: rangeHeader }) : undefined;
  const object = await bucket.get(`collections/assets/${collection}/${id}`, rangeHeaders ? { range: rangeHeaders } : undefined);
  if (!object) return null;
  const headers = new Headers({
    "cache-control": "no-store",
    "content-type": object.httpMetadata?.contentType || "application/octet-stream",
    etag: object.httpEtag,
  });
  let status = 200;
  let responseLength = object.size;
  if (object.httpMetadata?.contentType?.startsWith("video/")) headers.set("accept-ranges", "bytes");
  const responseRange = object.range ? resolveByteRange(rangeHeader, object.size) : null;
  if (responseRange) {
    const { offset, length } = responseRange;
    headers.set("content-range", `bytes ${offset}-${Math.max(offset, offset + length - 1)}/${object.size}`);
    responseLength = length;
    status = 206;
  }
  headers.set("content-length", String(responseLength));
  return new Response(object.body, { status, headers });
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

function resolvePreviewImageUrl(value: string | null, requestUrl: string) {
  if (!value) return null;

  try {
    if (value.startsWith("/") && !value.startsWith("//")) {
      const localUrl = new URL(value, requestUrl);
      return localUrl.pathname.startsWith("/images/") ? localUrl : null;
    }

  } catch {
    return null;
  }

  return null;
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

// Đọc nội dung site từ R2 và CHỈ trả về nếu đúng cấu trúc. Dữ liệu cũ/hỏng
// sẽ trả "{}" để phía client dùng mặc định (không làm vỡ giao diện).
async function readValidatedSiteContent(bucket: R2Bucket): Promise<string> {
  const object = await bucket.get(SITE_CONTENT_KEY);
  if (!object) return "{}";
  const stored = await object.text();
  try {
    return isValidSiteContent(JSON.parse(stored)) ? stored : "{}";
  } catch {
    return "{}";
  }
}

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    // Prepared for the www custom domain; DNS/domain activation is a separate reviewed operation.
    if(url.hostname==="www.vinprint.vn"){
      const canonical=new URL(url);canonical.hostname="vinprint.vn";canonical.protocol="https:";canonical.port="";
      return Response.redirect(canonical.href,308);
    }
    const legacyRedirect = resolveLegacyRedirect(url);

    // Canonicalize only the production host; keep local and preview origins usable.
    if (url.hostname === "vinprint.vn" && url.protocol === "http:") {
      const secureUrl = legacyRedirect ?? new URL(url);
      secureUrl.protocol = "https:";
      return Response.redirect(secureUrl.href, 308);
    }

    if (!legacyRedirect && isRetiredLegacyPath(url)) {
      return new Response('<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Trang đã ngừng</title><p>Trang này thuộc web cũ và đã ngừng. <a href="/">Về trang chủ VinPrint</a>.</p></html>', {
        status: 410,
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=86400", "x-robots-tag": "noindex" },
      });
    }

    if (url.pathname.startsWith("/api/free-tools/")) return handleLimitedFreeToolRequest(request,{origin:env.MUSE_FREE_TOOLS_ORIGIN,partnerKey:env.MUSE_VINPRINT_KEY},env.HERO_IMAGES);

    if (url.pathname.startsWith("/admin") && !(await isAdminRequest(request, env))) {
      return new Response("Khu vực quản trị yêu cầu đăng nhập qua Cloudflare Access.", {
        status: 401,
        headers: { "cache-control": "no-store", "content-type": "text/plain; charset=utf-8" },
      });
    }

    if (url.pathname === "/api/admin/images") {
      if (!(await isAdminRequest(request, env))) {
        return Response.json({ error: "unauthorized" }, { status: 401 });
      }

      if (!env.HERO_IMAGES) {
        return Response.json({ error: "storage_unavailable" }, { status: 503 });
      }

      if (request.method === "GET") {
        if (url.searchParams.has("path")) {
          const currentPath = normalizeManagedImagePath(url.searchParams.get("path"));
          if (!currentPath) return Response.json({ error: "invalid_image_path" }, { status: 400 });

          const override = await getManagedImageOverride(currentPath, env.HERO_IMAGES);
          if (override) return override;

          const staticAssetUrl = new URL(currentPath, request.url);
          staticAssetUrl.searchParams.set("vinprint_asset", "1");
          if (env.ASSETS?.fetch) {
            return withNoStore(await env.ASSETS.fetch(new Request(staticAssetUrl)));
          }
          return new Response(null, {
            status: 302,
            headers: { location: staticAssetUrl.toString(), "cache-control": "no-store" },
          });
        }

        const listed = await env.HERO_IMAGES.list({ prefix: "overrides/images/", limit: 1000, include: ["customMetadata", "httpMetadata"] } as unknown as R2ListOptions);
        return Response.json({
          items: listed.objects.map((object) => ({
            path: `/${object.key.slice("overrides/".length)}`,
            bytes: object.size,
            uploadedAt: object.customMetadata?.uploadedAt || object.uploaded.toISOString(),
            uploadedBy: object.customMetadata?.uploadedBy || "",
          })),
        }, { headers: { "cache-control": "no-store" } });
      }

      const managedPath = normalizeManagedImagePath(url.searchParams.get("path"));
      if (!managedPath) {
        return Response.json({ error: "invalid_image_path" }, { status: 400 });
      }
      const objectKey = `overrides${managedPath}`;

      if (request.method === "DELETE") {
        await env.HERO_IMAGES.delete(objectKey);
        cachedOverridePaths?.delete(objectKey);
        return Response.json({ ok: true, path: managedPath }, { headers: { "cache-control": "no-store" } });
      }

      if (request.method !== "PUT") {
        return new Response(null, { status: 405, headers: { allow: "GET, PUT, DELETE" } });
      }

      const contentType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() || "";
      if (!managedImageTypes.has(contentType)) {
        return Response.json({ error: "invalid_image_type" }, { status: 415 });
      }

      const declaredSize = Number(request.headers.get("content-length") || 0);
      if (declaredSize > maxManagedImageSize) {
        return Response.json({ error: "image_too_large" }, { status: 413 });
      }

      const bytes = await request.arrayBuffer();
      if (!bytes.byteLength || bytes.byteLength > maxManagedImageSize) {
        return Response.json({ error: "image_too_large" }, { status: 413 });
      }

      const uploadedBy = (request.headers.get("cf-access-authenticated-user-email") || request.headers.get("oai-authenticated-user-email") || "local-preview").trim().toLowerCase();
      await env.HERO_IMAGES.put(objectKey, bytes, {
        httpMetadata: { contentType, cacheControl: "no-store" },
        customMetadata: { uploadedAt: new Date().toISOString(), uploadedBy },
      });
      cachedOverridePaths?.add(objectKey);

      return Response.json({ ok: true, path: managedPath, version: Date.now() }, { headers: { "cache-control": "no-store" } });
    }

    if (url.pathname === "/api/site-content" && request.method === "GET") {
      if (!env.HERO_IMAGES) {
        return Response.json({}, { headers: { "cache-control": "public, max-age=30" } });
      }
      const body = await readValidatedSiteContent(env.HERO_IMAGES);
      return new Response(body, {
        headers: {
          "content-type": "application/json; charset=utf-8",
          "cache-control": "public, max-age=30",
        },
      });
    }

    if (url.pathname === "/api/admin/site-content") {
      if (!(await isAdminRequest(request, env))) {
        return Response.json({ error: "unauthorized" }, { status: 401 });
      }
      if (!env.HERO_IMAGES) {
        return Response.json({ error: "storage_unavailable" }, { status: 503 });
      }

      if (request.method === "GET") {
        const body = await readValidatedSiteContent(env.HERO_IMAGES);
        return new Response(body, {
          headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
        });
      }

      if (request.method === "DELETE") {
        await env.HERO_IMAGES.delete(SITE_CONTENT_KEY);
        return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
      }

      if (request.method !== "PUT") {
        return new Response(null, { status: 405, headers: { allow: "GET, PUT, DELETE" } });
      }

      const raw = await request.text();
      if (raw.length > 200_000) {
        return Response.json({ error: "content_too_large" }, { status: 413 });
      }
      let parsedContent: unknown;
      try {
        parsedContent = JSON.parse(raw);
      } catch {
        return Response.json({ error: "invalid_json" }, { status: 400 });
      }
      // Chỉ lưu khi đúng cấu trúc — chặn dữ liệu sai làm hỏng trang công khai.
      if (!isValidSiteContent(parsedContent)) {
        return Response.json({ error: "invalid_content_shape" }, { status: 422 });
      }
      await env.HERO_IMAGES.put(SITE_CONTENT_KEY, raw, {
        httpMetadata: { contentType: "application/json", cacheControl: "no-store" },
      });
      return Response.json({ ok: true, version: Date.now() }, { headers: { "cache-control": "no-store" } });
    }

    if (url.pathname === "/api/media/collections" && request.method === "GET") {
      if (!env.HERO_IMAGES) return Response.json({ error: "storage_unavailable" }, { status: 503 });
      const collection = normalizeMediaCollection(url.searchParams.get("collection"));
      if (!collection) return Response.json({ error: "invalid_collection" }, { status: 400 });
      const items = await getMediaCollection(collection, env.HERO_IMAGES);
      return Response.json({ collection, items }, { headers: { "cache-control": "no-store" } });
    }

    if (url.pathname === "/api/admin/media-collections") {
      if (!(await isAdminRequest(request, env))) return Response.json({ error: "unauthorized" }, { status: 401 });
      if (!env.HERO_IMAGES) return Response.json({ error: "storage_unavailable" }, { status: 503 });

      const collection = normalizeMediaCollection(url.searchParams.get("collection"));
      if (!collection) return Response.json({ error: "invalid_collection" }, { status: 400 });

      if (request.method === "GET") {
        const items = await getMediaCollection(collection, env.HERO_IMAGES);
        return Response.json({ collection, items }, { headers: { "cache-control": "no-store" } });
      }

      if (request.method === "POST") {
        const action = url.searchParams.get("action");
        const items = await getMediaCollection(collection, env.HERO_IMAGES);

        if (action === "theme-tet-2027" || action === "restore-tet-2027") {
          if (collection === "ai247") return Response.json({ error: "invalid_collection" }, { status: 400 });
          const backupKey = `collections/backups/tet-2027/${collection}.json`;
          const backup = await env.HERO_IMAGES.get(backupKey);
          if (action === "restore-tet-2027" && !backup) return Response.json({ error: "backup_not_found" }, { status: 404 });
          if (action === "theme-tet-2027" && !backup) {
            await env.HERO_IMAGES.put(backupKey, JSON.stringify(items), { httpMetadata: { contentType: "application/json" } });
          }
          const nextItems = action === "restore-tet-2027" ? await backup!.json<ManagedMediaItem[]>() : applyTetProductImages(collection, items);
          if (!Array.isArray(nextItems)) return Response.json({ error: "invalid_backup" }, { status: 500 });
          await saveMediaCollection(collection, nextItems, env.HERO_IMAGES);
          return Response.json({ ok: true, collection, items: nextItems }, { headers: { "cache-control": "no-store" } });
        }

        if (action === "restore-missing") {
          const existingIds = new Set(items.map((item) => item.id));
          const restored = DEFAULT_MEDIA_COLLECTIONS[collection].filter((item) => !existingIds.has(item.id)).map((item) => ({ ...item }));
          const nextItems = [...items, ...restored];
          await saveMediaCollection(collection, nextItems, env.HERO_IMAGES);
          return Response.json({ ok: true, collection, items: nextItems }, { headers: { "cache-control": "no-store" } });
        }

        if (action === "restore-item") {
          const id = normalizeMediaItemId(url.searchParams.get("id"));
          const original = id ? DEFAULT_MEDIA_COLLECTIONS[collection].find((item) => item.id === id) : undefined;
          if (!id || !original) return Response.json({ error: "original_media_not_found" }, { status: 400 });
          await env.HERO_IMAGES.delete(`collections/assets/${collection}/${id}`);
          const currentIndex = items.findIndex((item) => item.id === id);
          const nextItems = currentIndex >= 0
            ? items.map((item, index) => index === currentIndex ? { ...original } : item)
            : [...items, { ...original }];
          await saveMediaCollection(collection, nextItems, env.HERO_IMAGES);
          return Response.json({ ok: true, collection, item: original, items: nextItems }, { headers: { "cache-control": "no-store" } });
        }

        // Đổi tiêu đề / nhóm (và link) của một mẫu mà KHÔNG cần tải lại ảnh.
        if (action === "update-meta") {
          const id = normalizeMediaItemId(url.searchParams.get("id"));
          const index = id ? items.findIndex((item) => item.id === id) : -1;
          if (index < 0) return Response.json({ error: "media_not_found" }, { status: 400 });
          const current = items[index];
          const title = (url.searchParams.get("title") ?? current.title).trim().slice(0, 120) || current.title;
          const category = (url.searchParams.get("category") ?? current.category).trim().slice(0, 80) || current.category;
          const hrefValue = url.searchParams.get("href");
          const href = hrefValue && hrefValue.startsWith("/") && !hrefValue.startsWith("//") ? hrefValue.slice(0, 200) : current.href;
          const nextItems = items.map((item, i) => (i === index ? { ...item, title, category, href } : item));
          await saveMediaCollection(collection, nextItems, env.HERO_IMAGES);
          return Response.json({ ok: true, collection, items: nextItems }, { headers: { "cache-control": "no-store" } });
        }

        return Response.json({ error: "invalid_action" }, { status: 400 });
      }

      const id = normalizeMediaItemId(url.searchParams.get("id"));
      if (!id) return Response.json({ error: "invalid_media_id" }, { status: 400 });

      if (request.method === "DELETE") {
        const items = await getMediaCollection(collection, env.HERO_IMAGES);
        const removed = items.find((item) => item.id === id);
        const nextItems = items.filter((item) => item.id !== id);
        if (removed?.src.startsWith(`/media/collections/${collection}/`)) {
          await env.HERO_IMAGES.delete(`collections/assets/${collection}/${id}`);
        }
        await saveMediaCollection(collection, nextItems, env.HERO_IMAGES);
        return Response.json({ ok: true, collection, id, items: nextItems }, { headers: { "cache-control": "no-store" } });
      }

      if (request.method !== "PUT") return new Response(null, { status: 405, headers: { allow: "GET, PUT, POST, DELETE" } });
      const contentType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() || "";
      if (!managedCollectionMediaTypes.has(contentType)) return Response.json({ error: "invalid_media_type" }, { status: 415 });
      if (contentType.startsWith("video/") && collection !== "hot-products" && collection !== "ai247") return Response.json({ error: "video_not_allowed" }, { status: 415 });
      const declaredSize = Number(request.headers.get("content-length") || 0);
      const sizeLimit = contentType.startsWith("video/") ? maxManagedVideoSize : maxManagedCollectionImageSize;
      if (!request.body || declaredSize > sizeLimit) return Response.json({ error: "media_too_large" }, { status: 413 });

      const title = (url.searchParams.get("title") || "Mẫu sản phẩm mới").trim().slice(0, 120);
      const category = (url.searchParams.get("category") || "Sản phẩm VinPrint").trim().slice(0, 80);
      const hrefValue = url.searchParams.get("href") || "/san-pham";
      const href = hrefValue.startsWith("/") && !hrefValue.startsWith("//") ? hrefValue.slice(0, 200) : "/san-pham";
      const kind = contentType === "image/gif" ? "gif" : contentType.startsWith("video/") ? "video" : "image";
      const item: ManagedMediaItem = { id, kind, src: `/media/collections/${collection}/${id}`, title, category, href };

      await env.HERO_IMAGES.put(`collections/assets/${collection}/${id}`, request.body, {
        httpMetadata: { contentType, cacheControl: "no-store" },
        customMetadata: { uploadedAt: new Date().toISOString(), collection, id },
      });
      const items = await getMediaCollection(collection, env.HERO_IMAGES);
      const existingIndex = items.findIndex((entry) => entry.id === id);
      const nextItems = existingIndex >= 0
        ? items.map((entry, index) => index === existingIndex ? item : entry)
        : [...items, item];
      await saveMediaCollection(collection, nextItems, env.HERO_IMAGES);
      return Response.json({ ok: true, collection, item, items: nextItems, version: Date.now() }, { headers: { "cache-control": "no-store" } });
    }

    if (request.method === "GET" && url.pathname.startsWith("/media/collections/")) {
      const parts = url.pathname.slice("/media/collections/".length).split("/");
      const collection = normalizeMediaCollection(parts[0] || null);
      const id = normalizeMediaItemId(parts[1] || null);
      if (!collection || !id) return new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
      const media = await getCollectionMedia(collection, id, env.HERO_IMAGES, request.headers.get("range"));
      return media || new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
    }

    if (url.pathname === "/api/admin/videos") {
      if (!(await isAdminRequest(request, env))) {
        return Response.json({ error: "unauthorized" }, { status: 401 });
      }
      if (!env.HERO_IMAGES) {
        return Response.json({ error: "storage_unavailable" }, { status: 503 });
      }

      const slot = normalizeManagedVideoSlot(url.searchParams.get("slot"));
      if (request.method === "GET") {
        if (url.searchParams.has("slot")) {
          if (!slot) return Response.json({ error: "invalid_video_slot" }, { status: 400 });
          const video = await getManagedVideo(slot, env.HERO_IMAGES, request.headers.get("range"));
          return video || new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
        }

        const listed = await env.HERO_IMAGES.list({ prefix: "overrides/videos/", limit: 100 });
        return Response.json({
          items: listed.objects.map((object) => ({
            slot: object.key.slice("overrides/videos/".length),
            bytes: object.size,
            uploadedAt: object.customMetadata?.uploadedAt || object.uploaded.toISOString(),
            uploadedBy: object.customMetadata?.uploadedBy || "",
            contentType: object.httpMetadata?.contentType || "video/mp4",
          })),
        }, { headers: { "cache-control": "no-store" } });
      }

      if (!slot) return Response.json({ error: "invalid_video_slot" }, { status: 400 });
      const objectKey = `overrides/videos/${slot}`;

      if (request.method === "DELETE") {
        await env.HERO_IMAGES.delete(objectKey);
        return Response.json({ ok: true, slot }, { headers: { "cache-control": "no-store" } });
      }
      if (request.method !== "PUT") {
        return new Response(null, { status: 405, headers: { allow: "GET, PUT, DELETE" } });
      }

      const contentType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() || "";
      if (!managedVideoTypes.has(contentType)) {
        return Response.json({ error: "invalid_video_type" }, { status: 415 });
      }
      const declaredSize = Number(request.headers.get("content-length") || 0);
      if (!request.body || declaredSize > maxManagedVideoSize) {
        return Response.json({ error: "video_too_large" }, { status: 413 });
      }

      const uploadedBy = (request.headers.get("cf-access-authenticated-user-email") || request.headers.get("oai-authenticated-user-email") || "local-preview").trim().toLowerCase();
      await env.HERO_IMAGES.put(objectKey, request.body, {
        httpMetadata: { contentType, cacheControl: "no-store" },
        customMetadata: { uploadedAt: new Date().toISOString(), uploadedBy },
      });
      return Response.json({ ok: true, slot, version: Date.now() }, { headers: { "cache-control": "no-store" } });
    }

    if (request.method === "GET" && url.pathname.startsWith("/media/videos/")) {
      const slot = normalizeManagedVideoSlot(url.pathname.slice("/media/videos/".length));
      if (!slot) return new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
      const video = await getManagedVideo(slot, env.HERO_IMAGES, request.headers.get("range"));
      return video || new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
    }

    if (request.method === "GET" && url.pathname.startsWith("/images/") && env.HERO_IMAGES) {
      const override = await getManagedImageOverride(url.pathname, env.HERO_IMAGES);
      if (override) return override;

      // Keep every admin-manageable image URL revalidatable. Without this
      // redirect, a browser can retain the original static file and never ask
      // the Worker for a newly uploaded override at the same pathname.
      if (url.searchParams.get("vinprint_asset") !== "1") {
        const staticAssetUrl = new URL(url);
        staticAssetUrl.searchParams.set("vinprint_asset", "1");
        return new Response(null, {
          status: 307,
          headers: {
            location: staticAssetUrl.toString(),
            "cache-control": "no-store",
          },
        });
      }
    }

    if (legacyRedirect) {
      return new Response(null, {
        status: 301,
        headers: {
          location: legacyRedirect.toString(),
          "cache-control": "public, max-age=3600",
        },
      });
    }

    if (url.pathname === "/_vinext/image") {
      const fetchSourceAsset = async (path: string) => {
        const assetRequest = new Request(new URL(path, request.url));
        const assetUrl = new URL(assetRequest.url);
        if (assetUrl.pathname.startsWith("/images/")) {
          const override = await getManagedImageOverride(assetUrl.pathname, env.HERO_IMAGES);
          if (override) return override;
        }
        return env.ASSETS?.fetch
          ? env.ASSETS.fetch(assetRequest)
          : fetch(assetRequest);
      };
      const imageUrl = resolvePreviewImageUrl(url.searchParams.get("url"), request.url);
      if (!imageUrl) {
        return new Response("Invalid image URL", { status: 400 });
      }
      const fetchFallbackImage = async () => {
        if (imageUrl.origin !== url.origin) {
          return fetch(new Request(imageUrl));
        }

        const override = await getManagedImageOverride(imageUrl.pathname, env.HERO_IMAGES);
        if (override) return override;

        if (env.ASSETS?.fetch) {
          return fetchSourceAsset(`${imageUrl.pathname}${imageUrl.search}`);
        }

        // Cloudflare production builds can serve static assets without exposing
        // an ASSETS binding to the Worker. Fetching the same zone from here
        // triggers error 1042, so let the browser request the verified raw path.
        return Response.redirect(imageUrl.toString(), 302);
      };
      const images = env.IMAGES;

      if (!images) {
        return withNoStore(await fetchFallbackImage());
      }

      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      try {
        const optimizedResponse = await handleImageOptimization(request, {
          fetchAsset: fetchSourceAsset,
          transformImage: async (body, { width, format, quality }) => {
            const result = await images.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
            const transformedResponse = result.response();
            if (!transformedResponse.ok) {
              throw new Error(`Image transformation failed with status ${transformedResponse.status}`);
            }
            return transformedResponse;
          },
        }, allowedWidths);

        const response = optimizedResponse.ok || optimizedResponse.status < 500
          ? optimizedResponse
          : await fetchFallbackImage();
        return withNoStore(response);
      } catch {
        return withNoStore(await fetchFallbackImage());
      }
    }

    const response = await handler.fetch(request, env, ctx);
    const headers = new Headers(response.headers);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("X-Frame-Options", "SAMEORIGIN");
    headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
    const contentSecurityPolicy =
      "default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; object-src 'none'; worker-src 'self' blob:; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://static.cloudflareinsights.com https://connect.facebook.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https:; frame-src https://www.photopea.com https://www.google.com https://www.google.com.vn https://www.googletagmanager.com; manifest-src 'self' https://vinprint.vn";
    headers.set(
      "Content-Security-Policy",
      url.protocol === "https:"
        ? `${contentSecurityPolicy}; upgrade-insecure-requests`
        : contentSecurityPolicy,
    );

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};

export default worker;
