# Hoàn thiện giao diện Tết và trang UV DTF theo mẫu duyệt

Issue: https://github.com/cdrvietnam-tech/vinprint/issues/60
Base: `59a23ca8602e35a83bb83d0d12eaf45a7b5540d0`.

Chủ đã duyệt bản local và yêu cầu tạo PR để duyệt xuất bản. Đây là đề xuất thay đổi; chưa merge/deploy. Merge vào main sẽ kích hoạt xuất bản trên Cloudflare.

## Phạm vi

- Tinh gọn trang chủ, kho mẫu, danh mục cửa hàng và trang dịch vụ: giảm khung/nền lặp lại, làm rõ ảnh, tên và giá; tăng cỡ chữ hỗ trợ trên điện thoại.
- Mười trang tem dùng gallery tổng thể/chi tiết/ứng dụng và quy cách đặt in. Ảnh chi tiết có ghi rõ phóng từ ảnh minh họa.
- Riêng UV DTF khi dùng theme Tết: triển khai hai ảnh demo đã được chủ duyệt thành giao diện thật, gồm gallery, ảnh chi tiết tròn, nút báo giá/Zalo, hai ảnh ứng dụng; phần tư vấn có ảnh, nên chọn/cần thử mẫu, checklist, FAQ native và hướng dẫn liên quan.
- Bỏ avatar chứng thực minh họa và số liệu uy tín không có nguồn ngay cạnh; dẫn khách sang nguồn Shopee/Google. Giữ cấu hình quản trị cũ.
- Ghi danh hai ảnh mới vào danh mục quản trị ảnh đúng trang UV DTF. Preview harness xử lý đúng ảnh tĩnh sau redirect `vinprint_asset=1`.

## Bảo toàn

Giữ logo, sidebar, header, ảnh bìa trang chủ và theme Tết; không đổi giá, 241 sản phẩm/841 phân loại, thông tin liên hệ, cấu hình quản trị hay cơ chế công cụ. Không đổi URL/canonical/robots/schema. FAQ hiển thị lấy cùng nguồn với FAQ schema.

Phần đầu UV DTF đã chốt được so geometry, chữ và nguồn ảnh trước/sau tại 360/390/768/1440. Chỉ đổi định dạng hai ảnh PNG sang WebP lossless; từng pixel RGBA giải mã trùng nguồn đã duyệt. Kích thước ảnh giữ 1536×1024 và 1024×1536, các vùng ảnh vẫn khớp demo. Ảnh dưới tải lazy và dùng chung cache. Tổng hai nguồn giảm 3.752.639 xuống 2.665.024 byte (29%). Các asset là minh họa AI, vẫn có nhãn; chưa thay bằng ảnh sản xuất thực tế.

Không gửi form hoặc tin nhắn khách hàng khi kiểm thử. Không đụng Muse cổng5000/tunnel/watchdog. Bản nháp dữ liệu Shopee có từ trước không nằm trong commit.

## Nghiệm thu

- Build, TypeScript và lint toàn repo đạt.
- 56 HTML/Facebook tests; 140 unit tests; 6 operator tests và 4 review gate tests đạt.
- Audit31 bài và liên kết ngoài đạt.
- Chrome360/390/768/1440: chọn mẫu, calculator, đổi chất liệu, tìm kho mẫu, báo giá không dính mẫu cũ; gallery/ảnh lớn/quy cách; FAQ đóng/mở và Zalo; ảnh có kích thước thật, icon không phóng to, không tràn ngang.
- Catalog: 241 trang200, 841 phân loại khớp nguồn; lọc/sắp xếp/số lượng/tổng tiền/ảnh/nút đặt hàng đạt390/1440; sitemap và404 hợp lệ.
- Tám lượt chụp home/library/catalog/services bảo toàn các vùng khóa, themeTết và không tràn ngang; khóa thêm vùng đầu UV ở4widths.

Bằng chứng chọn lọc: [thư mục ảnh và biên nhận](../evidence/storefront-refinement/). Log chi tiết local ở `.preview/visual-refine/*-pr.log`.

## Review và rollback

Ảnh chụp là giao diện chạy thật. Ảnh demo gốc là nguồn minh họa đã duyệt, không phải bằng chứng sản xuất. CSS crop dùng cùng nguồn WebP đã ghi rõ kích thước trong quản trị ảnh; khi thay ảnh quản trị cần giữ artboard tương ứng.

Thay đổi tác động storefront và phần hiển thị sản phẩm, không có migration. Có thể rollback bằng revert commit PR rồi triển khai lại main. Không hoàn tác dữ liệu quản trị vì PR không ghi dữ liệu quản trị.

Local: http://127.0.0.1:4183/san-pham/tem-uv-dtf#ung-dung.
