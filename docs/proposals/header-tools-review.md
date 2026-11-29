# Nút Công cụ xử lý file và header cố định

Issue: https://github.com/cdrvietnam-tech/muse-aistudio/issues/182

Base: PR42 đã xuất bản, merge86816d0b79002ecf2381c1623f5ac96532066ec3. Đây là đề xuất riêng chưa xuất bản.

- Thêm một lối vào /cong-cu-mien-phi ở thanh tiện ích desktop và nút “Công cụ” ở mobile; tên truy cập đầy đủ “Công cụ xử lý file”. Nút desktop/mobile loại trừ nhau theo breakpoint, không tạo hai điểm dừng tab đang hiển thị.
- Header giữ ở top=0 khi cuộn trên trang chủ, sản phẩm, kho mẫu và trang dịch vụ. Trước đây chỉ có sticky ở <=700px, desktop chưa có.
- Đồng bộ component ở Storefront và StorefrontFrame; thu gọn các tiện ích phụ tại breakpoint để không tràn ngang. Giữ Đặt in ngay và lối mở danh mục mobile. Hoa Tết vẫn ở màn hình rộng; không thay theme, ảnh bìa, sidebar, giá hoặc dữ liệu quản trị.
- Theo yêu cầu tiếp theo của chủ, PR43 đã bổ sung bố cục bảng giá/quy trình được chọn. Xem pricing-process-review.md; cần duyệt đúng head mới cho toàn bộ phạm vi.

## Nghiệm thu
- Browser trước sửa trên vinprint.vn đỏ: không có nút Công cụ ở header.
- Browser sau sửa: 4 trang × 7 viewport 360/390/430/768/1024/1440/1920 = 28 trường hợp, top=0 sau cuộn, không tràn ngang, đúng một nút công cụ visible trong header; nhấn tới đúng trang công cụ; menu mobile mở/đóng được, báo giá mở/đóng được; không lỗi JavaScript.
- Build, TypeScript (noEmit, incremental false), ESLint đạt. 48 HTML test đạt; 6 operator test, content audit và agent guard đạt.
- Ảnh/bảng đo: docs/evidence/header-tools; verifier: scripts/verify-header-tools.cjs. Không gửi tin nhắn hoặc ghi dữ liệu production.

## Xuất bản
Main tự triển khai Cloudflare. Chờ chủ duyệt exact head cho merge + xuất bản. Revert PR có thể hoàn tác, không migration và không thay cấu hình khóa.
