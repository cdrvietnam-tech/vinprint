# Cải tiến chọn quy cách và đặt in — 05/12/2026

Yêu cầu đã được chủ duyệt:5 đề xuất cải tiến sau khi thêm8 trang dịch vụ. Issue https://github.com/cdrvietnam-tech/vinprint/issues/53; tiếp tục trong PR52, không tạo gói xuất bản tách khỏi8 trang chưa merge.

## Hành vi
- Trên8 trang dịch vụ, thanh mobile còn Gọi ngay và Báo giá [đúng sản phẩm]. Nút báo giá submit form đang nhập để mở hộp thoại xem lại, rồi khách chủ động chọn gửi Zalo. Không nhảy về bảng giá tem chung. Header và mục báo giá trong sidebar cũng dùng form này; bố cục/logo/sidebar giữ nguyên.
- Form mặc định có kích thước và số lượng, lựa chọn tình trạng file, tùy chọn thêm và hành động xem lại. Giấy/gia công/khổ tham khảo/số mặt/ghi chú ở details, mặc định đóng. Đóng/mở không mất giá trị. Để trống thông số vẫn gửi yêu cầu tư vấn được.
- Ba tình trạng: Đã có file / Chưa có thiết kế / In lại mẫu cũ. Mỗi loại có hướng dẫn riêng, đi cùng nội dung báo giá. Không thêm upload, không tự gửi file hoặc tin nhắn.
- Ba ảnh so sánh riêng: kraft/couche, cán mờ/bóng, in vàng/ép kim vàng. Có nhãn trái/phải và lưu ý, ghi rõ ảnh minh họa AI; không thay cho mẫu giấy hoặc thử nghiệm thật. Prompt tại print-ux-images.md. Ảnh WebP1200×800, sinh thumbnail khi build, có mục quản trị override.
- Bốn bước sau khi gửi: kiểm file → báo giá → khách duyệt mẫu → chốt đơn và in. Không thêm giá, thời hạn sản xuất hoặc điều kiện thanh toán chưa được xác nhận.

## Nghiệm thu
Build, TypeScript, lint;55HTML/Facebook,130unit,6operator,4approval boundary;content audit31 bài. 27 lượt hồi quy8 trang/danh mục ở360/390/1440px. 8 lượt UX ở360/390/768/1440px, cả3 tình trạng file và3 ảnh so sánh; không gửi tin. Form mặc định360px cao633,91px, ngưỡng kiểm<700px; kiểm giữ quy cách và xóa context khi chuyển dịch vụ. Logo/thanh bên/hero text và hình học390/1440px, bytes ảnh logo/hero và themeTết giữ nguyên.

Bằng chứng: docs/evidence/print-service-ux/. Preview http://127.0.0.1:4183/dich-vu-in/card-visit#chon-quy-cach.

## Xuất bản
Chưa merge/deploy. Duyệt đề xuất là quyền triển khai local, không phải lệnh duyệt xuất bản exact-head. PR52 được cập nhật head mới, cần chủ duyệt head đó trước merge. Không đổi DNS, cấu hình hay nội dung quản trị production. Khôi phục bằng revert gói qua PR; không reset dữ liệu.
