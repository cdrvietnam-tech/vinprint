# Đồng bộ sản phẩm Shopee — bản local để duyệt

Issue: https://github.com/cdrvietnam-tech/vinprint/issues/58

## Phạm vi và nguồn

Chủ shop xác nhận chaucay_senda / shop ID 234032873 thuộc VinPrint và duyệt triển khai local. Bốn file xuất ngày 12/12/2026 là nguồn chuẩn: CSV liên kết Sapo, media_info, basic_info và sales_info. Không lấy số bán, sao đánh giá hay giá affiliate làm dữ liệu bán hàng của web.

- 241 sản phẩm, 841 phân loại, 1.479 URL ảnh riêng biệt; ảnh và mô tả ghép theo ID sản phẩm.
- 694 phân loại khớp ID CSV; 147 dòng CSV có ID mặc định 0 chỉ được ghép khi cả hai nguồn cùng có đúng một phân loại của sản phẩm đó. Mã, tên phân loại, giá và tồn kho cuối cùng lấy từ bản sales_info của Shopee.
- Giá VND lấy từ cột G; cột giá thị trường MY không sử dụng. Giá và tồn kho là snapshot, chưa tự đồng bộ theo thời gian.
- Một câu nháp `[Bạn điền kích thước vào đây…]` của sản phẩm 51353948033 được thay bằng hướng dẫn chọn phân loại/liên hệ. Mô tả nguồn giữ riêng trong snapshot để đối chiếu.

## Bản local

- Danh mục: http://127.0.0.1:4183/mau-co-san
- Trang chi tiết: http://127.0.0.1:4183/mau-co-san/51353948033
- Có lối vào từ `/san-pham` và `/mau-tem-moi`; không đổi logo, sidebar, trang chủ, ảnh bìa hoặc cấu hình theme Tết.
- Tìm kiếm không dấu/mã, lọc nhóm, sắp giá, xem thêm theo 24 sản phẩm; bộ lọc gọn trên điện thoại.
- Ảnh WebP 400px cho danh mục, ảnh lớn tối đa 1400px, giữ tỷ lệ/alpha; trung bình thumbnail khoảng 26 KB. 2.958 tài nguyên ảnh khoảng 151 MB trong local, không phải tải toàn bộ khi mở trang. Chưa upload R2 hoặc triển khai.
- Trang chi tiết có ảnh/phân loại/số lượng/giá tạm tính. Các nút đặt hàng tại trang, header và cuối điện thoại giữ đúng ID phân loại, mẫu, giá và số lượng. Không tự thanh toán/giữ hàng hoặc gửi tin nhắn.
- Mô tả là nội dung từ shop, cần chủ duyệt các cam kết/chính sách và nội dung sản phẩm cũ trước khi xuất bản. Không tự loại chậu cây, phụ kiện hoặc ly khỏi yêu cầu đồng bộ toàn bộ.

## Kiểm chứng thực tế

- Build hoàn thành; TypeScript đạt; lint 0 lỗi, 3 cảnh báo img do dùng ảnh WebP tối ưu trước thay endpoint tối ưu khi chạy.
- 7 kiểm tra unit đạt, gồm luồng báo giá có sẵn và 4 kiểm tra danh mục.
- Chrome 390/1440: tìm kiếm, trạng thái rỗng, lọc, sắp giá, xem thêm, ảnh giữ tỷ lệ, đổi phân loại/số lượng, tạm tính, mẫu cũ không lọt sang yêu cầu mới, header/mobile order giữ lựa chọn.
- Đối chiếu 841 giá/tồn kho/tên phân loại với snapshot nguồn; 241 trang HTTP200, ID lạ 404; không tràn ngang, theme tet, không POST tạo liên hệ/tin nhắn.
- Source invariants: `app/page.tsx`, `StorefrontFrame.tsx`, `seasonal-themes.ts`, `site-content.ts` không thay đổi so với main 0311611b3458b9561464ad82e58373be13c90f66.
- Evidence: `.preview/shopee-export-review/acceptance.json`, `local-receipt.json`, ảnh catalog/detail/order/home ở 390/1440, `preview-desktop.png`. File xuất gốc không sửa.

## Chạy lại local

Ảnh tạo bằng `node scripts/shopee/build-catalog.cjs` từ `.preview/shopee-export-review/complete-inventory.json`. Raw snapshot/cache chỉ local. Nghiệm thu: `node scripts/verify-shopee-catalog.cjs`.

Build mirror tại `C:/Users/Admin/.codex/visualizations/2026/11/27/01a21d35-bbb2-7981-8522-5bc64ec2d532/vinprint-home-fix-build`. Dùng `scripts/preview-built-storefront.mjs` với `VINPRINT_WORKER_PREVIEW_PORT=4183`, `VINPRINT_PREVIEW_BUILD_DIR=<mirror>/dist`, `VINPRINT_PREVIEW_CONTENT_FILE=<repo>/.preview/shopee-export-review/site-content-live.json`, `VINPRINT_PREVIEW_GALLERY_FILE=<repo>/.preview/shopee-export-review/gallery-live.json`. Đây là bucket preview local, không ghi production. Không chạy native `vinext start` thay harness: entry Worker cần ASSETS/HERO_IMAGES và MIME chính xác.

Anh đã duyệt bản local ngày 12/12/2026 và yêu cầu tạo PR để duyệt xuất bản toàn bộ danh mục. PR chưa được phép merge/deploy cho đến khi gate xác nhận bình luận duyệt đúng head. Sitemap 242 URL và nhóm quản trị ảnh cửa hàng được bổ sung khi đóng gói; giao diện đã duyệt không đổi. Không thay DNS, cấu hình quản trị, khóa cầu nối hay tiến trình Muse.

## Đóng gói PR

Bằng chứng chia sẻ tại `docs/evidence/shopee-catalog/`. Raw CSV/XLSX, snapshot nhập liệu, cache ảnh gốc và log lỗi chỉ local; PR chỉ chứa dữ liệu hiển thị đã chuẩn hóa, WebP tối ưu và bộ kiểm tra. Giá/tồn kho không phải kết nối đồng bộ tự động. Khi xuất bản chỉ merge đúng head đã duyệt, kiểm deployment và nghiệm thu lại các trang mới; giữ nguyên cấu hình theme Tết ở production. Rollback là PR hoàn tác commit đồng bộ; không xóa hay sửa các sản phẩm/dịch vụ cũ.

Nghiệm thu đóng gói: 140 unit, 55 HTML/Facebook, 6 operator, 4 review-gate, 4 importer Python; TypeScript/build đạt, lint0lỗi3cảnh báo ảnh tối ưu trước; audit31bài và liên kết đạt. Chrome390/1440 và toàn bộ241URL,841phân loại,241URL sitemap cùng1479ôảnh quản trị đều đạt. Các lần test sai root/chạy trước build đã được giữ log local và không tính là pass.
