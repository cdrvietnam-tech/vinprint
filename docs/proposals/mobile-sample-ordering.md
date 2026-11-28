# Cải tiến hộp chọn mẫu mobile — bản local

Issue: https://github.com/cdrvietnam-tech/muse-aistudio/issues/175

- Local: http://127.0.0.1:4181/mau-tem-moi ; trang chủ dùng chung component.
- “Xem rõ mẫu” mở ảnh lớn; “Dùng mẫu này” hoặc “Chọn mẫu này” mở hộp nhập gọn. Kích thước/số lượng có thể để trống nhờ tư vấn; không phát sinh đơn hàng.
- Ảnh preview168px trên mobile, tên/mã mẫu và nhãnAI luôn ở đầu. Nội dung yêu cầu đầy đủ nằm trong mục mở rộng. Cỡ chữ input16px. Đầu/nút đóng và chân/nút gửi nằm ngoài vùng cuộn; nền trang khóa cuộn khi mở và khôi phục khi đóng.
- Một nút “Sao chép & mở Zalo”: dành cửa sổ trong cú bấm của khách, copy toàn bộ mã/ảnh/thông số rồi mới điều hướng. Nếu copy lỗi, đóng cửa sổ trống, hiện nội dung cho copy thủ công; nếu popup bị chặn/đóng, báo đã copy và hiện link mở chat. Không tự gửi tin nhắn, không tự điền chat, không cấp clipboard cho iframe Photopea.
- Giữ theme Tết, hero, sidebar, bộ9ảnh và dữ liệu quản trị; không sửa giá/URL/schema. Không hợp nhất biểu mẫu báo giá hay sắp lại trang chủ trong đợt này.

## Nghiệm thu

Luồng chat4test; UI360×800,390×844,390×430,1440×900 giữ được cả nút đóng và gửi trước/sau cuộn; clipboard từ chối không điều hướng, popup bị chặn có fallback, ảnh/dùng mẫu tách riêng, không lỗi page. Harness giả lập cửa sổ chat/clipboard, không gửi liên hệ thật. Viewport thấp chỉ mô phỏng thiếu chiều cao, chưa thử bàn phím/iOS vật lý.

Bằng chứng: `docs/evidence/mobile-ordering/`; bài học và kiểm tra phòng ngừa: `docs/lessons/2026-11-28-mobile-sample-ordering.md`.

## Hoàn tác và xuất bản

Chỉ local/PR đề xuất. Nếu được duyệt đúng head, merge main tự build/xuất bản. Không cần đổi R2 gallery hay cấu hình riêng. Hoàn tác qua PR revert commit; không có thay đổi dữ liệu cần phục hồi.
