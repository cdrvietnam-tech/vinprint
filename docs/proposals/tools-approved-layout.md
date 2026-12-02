> Bản ghi v1: chủ đã phản hồi chưa giống demo. Bản hiệu chỉnh hiện tại và ảnh đối chiếu ở [tools-demo-match.md](tools-demo-match.md). Không coi kiểm thử chức năng v1 là bằng chứng chủ đã duyệt giao diện.

# Trang Công cụ xử lý file — local theo demo đã duyệt

## Phạm vi và nguồn chuẩn
Chủ duyệt ảnh `docs/evidence/tools-approved/approved-design.webp`, yêu cầu triển khai local trước, giữ theme Tết. Không có quyền merge/xuất bản phiên bản này. Thẻ demo #189; thẻ triển khai cdrvietnam-tech/muse-aistudio#190.

Main mới nhất đã có PR47 xử lý hàng loạt: abb960a1dbd129ba45caeae4257e1686364cd31a. Bản này bắt đầu từ main đó, không dùng checkout cũ PR46 để tránh mất batch. Theme/config/media production không sửa.

## Đối chiếu với mẫu duyệt
- Header logo + cành đào nhỏ, lối Trang chủ/Kho mẫu/Hướng dẫn/Gửi file đặt in.
- Giới thiệu gọn, giữ thông tin miễn phí và hạn mức thật trong phần mở rộng.
- Desktop 3 cột: danh mục 11 công cụ, khu xử lý file, hướng dẫn gửi đặt in. PTS/CDR dùng không gian rộng hơn; cột đặt in chuyển xuống dưới.
- Mobile có 4 công cụ chọn nhanh, nút Tất cả mở bộ chọn đủ 11 công cụ. Khu tải file và cài đặt một cột, thanh cố định Gọi/Zalo hai nút. Các trang khác giữ thanh liên hệ ba nút.
- Vùng kéo thả, chọn file, danh sách batch, tiến độ từng file, kết quả/ZIP vẫn hoạt động. Nút nén nêu rõ hành động; chưa chọn file thì vô hiệu hóa thật, không hiển thị kết quả giả.
- Ảnh sử dụng lại từ bộ hộp/túi đã duyệt; không dùng nguyên ảnh demo làm giao diện. Mọi lối Zalo lấy từ quản trị. Khách tải kết quả về máy rồi tự đính kèm, không ngụ ý tự chuyển file vào Zalo.

## Bảo toàn chức năng
`processing-preservation.json` chứng minh toàn bộ hook/handler của ToolWorkspace trước phần JSX giữ nguyên bit-for-bit từ PR47. PhotoEditor, CdrReader, browser-image-tools và free-tools không sửa. Không đổi API, quota 12 lượt/ngày, khóa riêng, model, server hoặc tunnel. PTS vẫn chỉ nạp khi khách chủ động mở và không cấp clipboard.

## Kiểm chứng thực tế
- Build, TypeScript, ESLint đạt; HTML/integration 54/54; unit 116/116; operator 6/6, approval boundary 4/4; audit 31 bài, Agent guard đạt.
- `scripts/verify-tools-approved-layout.cjs`: 66 tổ hợp (11 công cụ × 360/390/430/768/1024/1440px), không tràn ngang, 1 H1, canonical đúng, theme tet, không lỗi JS. Mobile chọn công cụ và nén batch đạt.
- Thử thật tại trình duyệt local: hai ảnh WebP giữ alpha/tỷ lệ, tải ZIP đủ hai file, tải đơn, JPG nền trắng và resize 1000×750, HEIC thành JPG, PDF hai trang thành PNG.
- Trạng thái bảo trì và quota429 được giả lập trong harness để xác minh lỗi không báo thành công; không chạy job AI, không gửi tin, analytics bị chặn. PTS/CDR chỉ nghiệm thu khung/điều khiển trong lượt này; không khẳng định đã thử chuyển CDR hoặc xuất PSD mới.
- Health thực của preview hiện online:false do chưa có cấu hình cầu nối riêng cho preview. Đã kiểm mobile390: thông báo bảo trì, nút chạy khóa, Zalo hỗ trợ vẫn có, không tràn ngang. File `actual-local-health.json`; không suy ra dịch vụ production bị tắt.
- Nhãn điều khiển có tên truy cập riêng để tránh tên chứa toàn bộ option của select. Đã nghiệm thu bằng getByLabel exact trong harness.

## Bản local và hoàn tác
Local: http://127.0.0.1:4183/cong-cu-mien-phi . Chưa merge/xuất bản. PR mới để chủ xem diff/ảnh trước hành động xuất bản riêng; giữ verify và operator-owner-approval trên đúng head. Nếu sau này được duyệt, main tự deploy; rollback bằng revert PR. Project Board vẫn thiếu read:project, chỉ cập nhật Issue, chưa đổi cột.
