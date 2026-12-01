# Tem dán hộp & túi giấy — bản duyệt

## Vấn đề và thay đổi
Trang ngành trước đây có 0 ảnh trong nội dung; mục thanh bên trang chủ chỉ lọc vật liệu chung, trong khi thanh bên các trang khác dẫn tới bài viết. Cả hai nay cùng dẫn tới `/nganh/sticker-hop-qua-tet`.

Bốn ảnh minh họa AI mới: tem đồng bộ hộp/túi, logo túi kraft, tem bắc qua mép hộp, tem ánh kim. Tổng ảnh sản phẩm WebP 210.014 byte; giữ tỷ lệ, ảnh đầu ưu tiên tải, ba ảnh sau tải lười. Ghi rõ minh họa AI và tem dán trên bao bì có sẵn.

Bố cục: ảnh chính → mẫu theo vị trí dán → chất liệu → chuẩn bị ảnh/kích thước/số lượng → hướng dẫn và FAQ. Giữ nội dung cũ trong phần đọc thêm. Chọn mẫu chuyển mã, ảnh và chất liệu sang form báo giá; không tự đặt kích thước, số lượng hoặc giá.

Giữ theme Tết, thông tin liên hệ quản trị và thay đổi PR44. Không thay giá, dịch vụ máy chủ, đăng nhập hay VIP.

## Bằng chứng
- Build đạt; HTML/integration 51/51; unit 113/113; operator 6/6; audit 31 bài đạt; Agent guard đạt.
- Playwright 360/390/430/768/1024/1440: không tràn ngang, theme tet, không lỗi JS; 390 và 1440 kiểm tra 4 mã mẫu, đổi chất liệu, yêu cầu không mẫu, mở/đóng ảnh; kiểm tra Zalo bằng mock, không gửi tin.
- Sửa nút đầu trang: SVG thiếu giới hạn kích thước khiến nút cao quá mức. Đã đặt icon 18px và nghiệm thu lại bằng ảnh.
- JSON-LD Article 4 ảnh, FAQ 5 câu khớp nội dung; canonical giữ nguyên, ngày sửa 01/12/2026.
- Xem `docs/evidence/packaging/` và script `scripts/verify-packaging.cjs`.

## Nguồn hướng dẫn vật liệu
Chỉ tham khảo nguyên tắc thử trên bề mặt sạch, khô, kiểm tra kết dính theo bề mặt; không khẳng định xưởng dùng vật liệu hãng này:
- https://www.avery.com/help/article/How-to-Apply-Your-Labels-Perfectly
- https://www.avery.com/help/article/labels-not-sticking-adhesion-issues

## Giới hạn và xuất bản
Ảnh không thay thế mẫu vật liệu thật. Tem niêm phong không mặc định là tem bảo hành/chống giả. Giá theo file và quy cách được xưởng xác nhận. Chưa xuất bản; cần chủ duyệt đúng head PR. Main tự triển khai khi merge; hoàn tác bằng revert commit của PR. Board Muse thiếu read:project nên chưa đổi cột; Issue187 theo dõi.
