// Kiểm tra chữ ký đăng nhập Cloudflare Access cho khu quản trị.
// Không tin tiêu đề email trần: chỉ tin JWT do Access ký, đúng AUD của ứng dụng "VinPrint Admin".
// AUD và tên miền nhóm là định danh công khai (không phải mật khẩu); lấy ngày 29/11/2026 từ Zero Trust.
export const ACCESS_TEAM_DOMAIN = "https://flat-art-e58c.cloudflareaccess.com";
export const ACCESS_ADMIN_AUD = "93955930cf7d43417af7723eb854271e7eec2fcae23c20de253a5d5d1eae3d26";

type Jwk = JsonWebKey & { kid?: string };
let cached: { keys: Jwk[]; expiresAt: number } | null = null;
export function resetAccessKeyCache() { cached = null; }

function b64url(value: string): Uint8Array<ArrayBuffer> {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

async function accessKeys(fetcher: typeof fetch, now: number, force = false): Promise<Jwk[]> {
  if (!force && cached && cached.expiresAt > now) return cached.keys;
  const response = await fetcher(`${ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`);
  if (!response.ok) throw new Error(`access certs ${response.status}`);
  const body = (await response.json()) as { keys?: Jwk[] };
  cached = { keys: body.keys ?? [], expiresAt: now + 3_600_000 };
  return cached.keys;
}

export function accessTokenFrom(request: Request): string | null {
  const header = request.headers.get("cf-access-jwt-assertion");
  if (header) return header;
  const cookie = request.headers.get("cookie") || "";
  const match = /(?:^|;\s*)CF_Authorization=([^;]+)/.exec(cookie);
  return match ? match[1] : null;
}

/** Trả email đã xác minh, hoặc null nếu token thiếu, sai chữ ký, sai AUD, sai nơi cấp hay hết hạn. */
export async function verifyAccessJwt(token: string | null, now = Date.now(), fetcher: typeof fetch = fetch, aud = ACCESS_ADMIN_AUD): Promise<string | null> {
  if (!token || token.length > 8192) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  let header: { alg?: string; kid?: string };
  let payload: Record<string, unknown>;
  try {
    header = JSON.parse(new TextDecoder().decode(b64url(parts[0])));
    payload = JSON.parse(new TextDecoder().decode(b64url(parts[1])));
  } catch { return null; }
  if (header.alg !== "RS256" || !header.kid) return null;
  let keys: Jwk[];
  try {
    keys = await accessKeys(fetcher, now);
    if (!keys.some((k) => k.kid === header.kid)) keys = await accessKeys(fetcher, now, true); // Access vừa xoay khóa
  } catch { return null; }
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) return null;
  try {
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64url(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
    if (!ok) return null;
  } catch { return null; }
  const seconds = Math.floor(now / 1000);
  const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!audiences.includes(aud)) return null;
  if (payload.iss !== ACCESS_TEAM_DOMAIN) return null;
  if (typeof payload.exp !== "number" || payload.exp <= seconds) return null;
  if (typeof payload.nbf === "number" && payload.nbf > seconds + 60) return null;
  return typeof payload.email === "string" ? payload.email.trim().toLowerCase() : null;
}
