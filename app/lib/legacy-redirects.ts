const LEGACY_REDIRECTS = new Map<string, string>([
  [
    "/product/sticker-trang-tri-pvc-chong-nuoc-sieu-ben-boc-khong-de-lai-keo-1000-mau-hot-trend-doc-la",
    "/san-pham/sticker-trang-tri",
  ],
]);

export function resolveLegacyRedirect(requestUrl: URL): URL | null {
  const sourcePath =
    requestUrl.pathname === "/" ? "/" : requestUrl.pathname.replace(/\/+$/, "");
  const targetPath = LEGACY_REDIRECTS.get(sourcePath);
  if (!targetPath) return null;

  const targetUrl = new URL(targetPath, requestUrl);
  targetUrl.search = requestUrl.search;
  return targetUrl;
}

// Đường dẫn còn sót từ web WordPress cũ (theme mẫu, sản phẩm demo). Trả 410 để Google xoá hẳn khỏi chỉ mục
// thay vì thử lại mãi như với 404. Đường dẫn cũ đã có trang mới thì khai ở LEGACY_REDIRECTS phía trên.
const RETIRED_PREFIXES = ["/shop", "/product", "/product-category", "/product-tag", "/wp-content", "/wp-admin", "/wp-includes", "/wp-json", "/comments", "/home", "/cart", "/checkout", "/my-account", "/wishlist", "/compare", "/portfolio"];
export function isRetiredLegacyPath(requestUrl: URL): boolean {
  const path = requestUrl.pathname.toLowerCase();
  if (path === "/feed" || path === "/feed/" || path === "/xmlrpc.php" || path === "/wp-login.php") return true;
  return RETIRED_PREFIXES.some((prefix) => path === prefix || path.startsWith(prefix + "/"));
}
