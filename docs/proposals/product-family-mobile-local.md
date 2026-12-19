# Ba cải tiến mobile cho 9 trang tem — bản local

[Thẻ việc #65](https://github.com/cdrvietnam-tech/vinprint/issues/65) · Theo [báo cáo QA64](https://github.com/cdrvietnam-tech/vinprint/issues/64).

Chủ đã duyệt bản local và yêu cầu tạo PR ngày 19/12/2026. Nhánh `agent-evolution/product-family-mobile-polish`, nền `300b85b2a459ca20d1bab3d47a5ef860bdad6806`. Chưa duyệt merge hoặc xuất bản head PR này.

## Đã thay đổi

1. **Báo giá cùng trang:** thanh mobile của chín trang tem khi dùng theme Tết mở form đúng sản phẩm, không đi về bảng giá trang chủ. Nếu khách đã bấm chọn A/B, thanh báo giá giữ đúng mẫu đó. Bấm báo giá chính trở lại mẫu sản phẩm SP; chuyển trang không mang mẫu cũ. Giữ liên hệ gọi và Zalo trực tiếp, cùng sự kiện đo lường hiện có.
2. **Ảnh có hành động rõ:** mỗi mẫu A/B có hai nút “Chọn mẫu này” và “Xem lớn”, cao tối thiểu44px. Phóng ảnh không đổi mẫu đang chọn. Báo giá ghi mã và URL ảnh riêng đúng mẫu A/B; chỉ mở/sao chép/gửi theo hành động chủ động của khách.
3. **Góc chi tiết sắc nét:** thêm chín ảnh minh họa cận cảnh1254×1254px, cùng tông Tết. Ảnh ứng dụng dùng file riêng cắt đúng vùng ảnh đã duyệt; thumbnail không kéo lộ phần chữ ở artboard. 36 ảnh riêng (main/detail/application/surface) có đăng ký trong danh mục ảnh quản trị. Ảnh chính và nội dung SEO/FAQ giữ nguyên.

## Xem local

| Trang | Đường dẫn |
|---|---|
| Tem giấy | http://127.0.0.1:4183/san-pham/tem-giay |
| Nhựa chống nước | http://127.0.0.1:4183/san-pham/tem-nhua-chong-nuoc |
| Nhựa trong | http://127.0.0.1:4183/san-pham/tem-nhua-trong |
| Tem bạc | http://127.0.0.1:4183/san-pham/tem-bac |
| Tem vàng | http://127.0.0.1:4183/san-pham/tem-vang |
| Hologram | http://127.0.0.1:4183/san-pham/tem-7-mau |
| Bảo hành | http://127.0.0.1:4183/san-pham/tem-bao-hanh |
| Tem phụ | http://127.0.0.1:4183/san-pham/tem-phu-san-pham |
| Sticker | http://127.0.0.1:4183/san-pham/sticker-trang-tri |

Anh có thể chọn mẫu B → đóng form → bấm báo giá ở thanh dưới, kiểm tên/mã; bấm Xem lớn; chuyển sang sản phẩm khác và mở báo giá lại.

## Kiểm chứng

- Build và TypeScript đạt; lint các file thay đổi không lỗi/cảnh báo.
- Trước khi đóng gói PR: lint toàn repo, 6 kiểm thử operator, content audit và guard evolution-proposal đạt.
- 143 kiểm thử đơn vị, 57 kiểm thử HTML/Facebook đạt. Test ảnh kiểm nguồn chi tiết≥1000px và đăng ký quản trị; SSR kiểm không tạo srcset sai kích thước.
- 36 lượt trình duyệt: 9 trang ×360/390/768/1440px. Đạt chọn/phóng A/B, ngữ cảnh SP/A/B, reset SP, mẫu/ảnh riêng, tap target44px, nguồn chi tiết1254px, không tràn ngang/JS error. Không gửi lead thử.
- Kiểm điều hướng client từ giấy mẫu B sang nhựa chống nước: mở SP-03, không mang UD-02 hoặc tên sản phẩm cũ; dialog khóa cuộn nền.
- So khớp trang chủ390/1440 và phần đầu UV DTF ở bốn kích thước: logo, thanh bên, header, ảnh bìa và theme không đổi. Source UV DTF và StorefrontFrame không đổi.
- Biên bản/ảnh: `.preview/product-family-mobile/final-qa.json`, `client-nav.json`, `home-lock.log`, `upper-lock.log`, `html.log`, `unit.log`, `macro-grid.png`.

Preview giữ chạy tại4183, dùng build `E:/vinprint/outputs/home-layout-fix/dist`. Ảnh cận cảnh là minh họa AI, có nhãn; không thay thế mẫu vật liệu thật. Đợt này không làm lại toàn bộ thứ tự nội dung hoặc tối ưu toàn bộ dung lượng ảnh đầu trang. Không đổi cấu hình online, dữ liệu cửa hàng, giá, URL/schema, khóa hoặc dịch vụ Muse.

## Xuất bản và hoàn tác

Chỉ merge/xuất bản sau khi chủ duyệt đúng SHA và kiểm tra bắt buộc đạt. Sau xuất bản kiểm đủ chín trang, ảnh riêng và luồng SP/A/B; đối chiếu logo/thanh bên/ảnh bìa/theme. Nếu cần hoàn tác, tạo PR revert commit thay đổi này để trở về giao diện sau PR63 tại `300b85b2a459ca20d1bab3d47a5ef860bdad6806`; không ghi đè cấu hình quản trị.
