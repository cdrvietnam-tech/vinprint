# Đồng bộ 9 trang sản phẩm — bản local

Thẻ việc: https://github.com/cdrvietnam-tech/vinprint/issues/62

Nhánh `agent-evolution/product-family-rollout`, nền `c6e4d97800c5d3893ea9220f41358c17bbdc8cbb`. Chủ đã duyệt local và yêu cầu tạo PR ngày 19/12/2026. Chỉ chuẩn bị PR; chưa duyệt merge hoặc xuất bản phiên bản này.

## Xem thử

| Trang | Local |
|---|---|
| Tem giấy | http://127.0.0.1:4183/san-pham/tem-giay |
| Tem nhựa chống nước | http://127.0.0.1:4183/san-pham/tem-nhua-chong-nuoc |
| Tem nhựa trong | http://127.0.0.1:4183/san-pham/tem-nhua-trong |
| Tem bạc | http://127.0.0.1:4183/san-pham/tem-bac |
| Tem vàng | http://127.0.0.1:4183/san-pham/tem-vang |
| Hologram | http://127.0.0.1:4183/san-pham/tem-7-mau |
| Tem bảo hành | http://127.0.0.1:4183/san-pham/tem-bao-hanh |
| Tem phụ sản phẩm | http://127.0.0.1:4183/san-pham/tem-phu-san-pham |
| Sticker trang trí | http://127.0.0.1:4183/san-pham/sticker-trang-tri |

## Phạm vi

Áp dụng bố cục UV DTF đã duyệt cho chín trang: ảnh chính và chi tiết, ảnh ứng dụng, yêu cầu báo giá, hướng dẫn chọn chất liệu, chuẩn bị file và FAQ. Nội dung và giá vẫn lấy từ dữ liệu từng sản phẩm. Giữ trang UV DTF, logo, thanh bên, ảnh bìa và theme Tết. Các theme khác dùng giao diện sản phẩm cũ.

Chín bộ ảnh dùng đúng ảnh demo đã tạo, chuyển WebP lossless, đối chiếu pixel với PNG nguồn. Ảnh là minh họa AI, có nhãn trên trang; không coi là ảnh đơn hàng thực tế. Cửa sổ ảnh dùng chung một nguồn mỗi trang. Khi thay ảnh qua quản trị cần giữ kích thước và bố cục artboard nguồn. Đã đăng ký chín ảnh trong danh mục quản trị.

## Bằng chứng local

- Build, TypeScript và lint phần thay đổi đạt.
- Trước khi đóng gói PR: lint toàn repo, 6 kiểm thử operator, content audit và guard chế độ evolution-proposal đạt.
- 57 kiểm thử HTML/Facebook và 140 kiểm thử đơn vị đạt.
- 36 lượt trình duyệt: chín trang × 360/390/768/1440px; kiểm ảnh, gallery, phóng ảnh, giá, ngữ cảnh báo giá SP/UD, FAQ, liên kết Zalo và tràn ngang.
- Kiểm lại bốn kích thước trang tem vàng sau khi bỏ biểu tượng lẫn trong cửa sổ ảnh bài viết.
- So sánh UV DTF ở bốn kích thước và trang chủ ở 390/1440px: vùng đầu, logo, thanh bên, ảnh bìa và theme không đổi.
- Log và ảnh chụp: `.preview/product-family-local/`; biên bản 36 lượt: `family-36-qa.json`; lượt tem vàng bổ sung: `family-qa.json`.

Preview được giữ chạy tại cổng 4183 để chủ duyệt. Không sửa dữ liệu sản phẩm Shopee, cấu hình online hoặc máy chủ Muse.

## Xuất bản và hoàn tác

Chờ chủ duyệt đúng SHA của PR rồi mới merge/xuất bản. Kiểm tra lại chín URL và các vùng được giữ nguyên sau xuất bản. Nếu cần hoàn tác, tạo PR revert commit thay đổi này để quay về giao diện tại `c6e4d97800c5d3893ea9220f41358c17bbdc8cbb`; không khôi phục hoặc ghi đè cấu hình quản trị.
