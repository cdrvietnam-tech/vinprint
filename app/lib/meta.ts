// Kết nối Meta (Facebook) của VinPrint. Các mã dưới đây là định danh công khai, không phải mật khẩu.
// Trang Facebook lấy từ Meta Business Suite (asset_id) chủ gửi ngày 29/11/2026.
export const FACEBOOK_PAGE_ID = "105514821740093";
export const FACEBOOK_PAGE_URL = `https://www.facebook.com/${FACEBOOK_PAGE_ID}`;
export const MESSENGER_URL = `https://m.me/${FACEBOOK_PAGE_ID}`;

/**
 * Meta Pixel (Events Manager → Nguồn dữ liệu → mã 15–16 chữ số). Để trống thì web không tải Pixel.
 * Có thể ghi đè bằng biến môi trường NEXT_PUBLIC_META_PIXEL_ID khi build.
 */
export const META_PIXEL_ID: string = (process.env.NEXT_PUBLIC_META_PIXEL_ID || "").trim();
export const META_PIXEL_ENABLED = /^\d{10,20}$/.test(META_PIXEL_ID);
