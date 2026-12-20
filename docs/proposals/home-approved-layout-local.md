# Trang chủ theo demo đã duyệt — bản local

Thẻ việc: https://github.com/cdrvietnam-tech/vinprint/issues/67

Chủ đã duyệt hai ảnh desktop/mobile, duyệt bản local và yêu cầu tạo PR ngày20/12/2026. Nhánh `agent-evolution/home-approved-layout`, nền `a8833f2c730cb77d136ca33e6f8f04654816299e`. Chưa duyệt merge hoặc xuất bản head PR này.

## Xem thử

**http://127.0.0.1:4183/** — cùng một URL cho máy tính và điện thoại.

Ảnh demo gốc: `C:/Users/Admin/.codex/visualizations/2026/11/27/01a21d35-bbb2-7981-8522-5bc64ec2d532/vinprint-home-redesign-2026-12-20/`.

Ảnh thực tế: `.preview/home-approved-local/home-1440-full.png`, `home-390-full.png`, `verified-360.png`, `verified-390.png`, `verified-768.png`, `verified-1440.png`, `verified-1920.png`. Ảnh full-page có thể ghi thanh liên hệ cố định ở đáy viewport lúc chụp; trên trang thật thanh vẫn cố định ở cuối màn hình khi cuộn.

## Bố cục đã triển khai

1. Giữ logo, header, sidebar và chính file ảnh bìa đang dùng. Phần chữ/chiều cao hero mobile gọn lại, ảnh vẫn giữ tỷ lệ SVG và nguồn gốc.
2. Dải lịch Tết/đếm ngược thấp hơn, mở rộng để xem lịch và cẩm nang đầy đủ.
3. Một khu chọn mẫu với sáu loại tem: giấy, chống nước, trong, ánh kim, hologram, UV DTF. Ba cột desktop, hai cột mobile. Có bộ lọc chất liệu, xem ảnh lớn, báo giá và đường vào kho mẫu có sẵn sớm. Tên tem liên kết tới trang chi tiết; bốn chất liệu khác vẫn có trong mục mở rộng.
4. Tính nhanh giá và quy trình ba bước nằm chung một khu. Bảng giá/điều kiện và toàn bộ năm bước cũ có thể mở xem; không thay đổi logic tính giá.
5. Bốn công cụ đại diện gọn hơn; đủ11 công cụ vẫn truy cập được. Hoạt ảnh minh họa chức năng tiếp tục dùng lại.
6. Khu hướng dẫn, đủ năm câu FAQ và tư vấn chất liệu phía dưới; thông tin xưởng, bản đồ theo yêu cầu, đánh giá nguồn và liên kết pháp lý nằm trong mục mở rộng.

## Bằng chứng

- Build, TypeScript và lint các file thay đổi đạt.
- Trước khi đóng gói PR: lint toàn repo, 6 kiểm thử operator, content audit và guard evolution-proposal đạt.
- 145 kiểm thử đơn vị và58 kiểm thử HTML/Facebook đạt.
- Trình duyệt ở360/390/768/1440/1920px: lưới đúng2/3cột, đủ sáu mẫu; phóng ảnh/chọn mẫu giữ đúng VP-code, không lẫn MT-OLD/8cm. Bộ lọc và menu ấn phẩm quảng cáo không mở nhầm báo giá.
- Máy tính giá: giấy5cm/1.000tem=229.000đ; thêm1.000tem=458.000đ. Chọn chất liệu chưa có giá không giữ giá giấy. Nội dung báo giá đúng chất liệu/số lượng và không lẫn mẫu trước đó.
- Bốn ảnh bảng giá mở được; FAQ năm câu, bảy công cụ bổ sung và các mục chi tiết mở được. Không tràn ngang, lỗi JavaScript hoặc gửi lead thử.
- Giả lập phản hồi API quản trị chỉ trong trình duyệt: đổi giá229.000→239.000 được phản ánh, FAQ/footer nhận nội dung tùy chỉnh. Noel/everyday dùng bố cục cũ, không bị CSS mới tác động; không ghi cấu hình.
- So sánh390/1440 với bản online trước: geometry logo/header/sidebar và chữ menu giống nhau; hash ảnh logo/sidebar/hero và viewBox SVG giống nhau; theme vẫn `tet`. UV DTF giữ nguyên ở bốn kích thước.
- Chiều cao thực đo ở1440px:4484→2548px (gọn khoảng43%); ở390px:6887→3227px (khoảng53%). Đây là độ dài bố cục khi các mục chi tiết đóng, không phải số đo hiệu năng hoặc CWV.

Biên bản: `.preview/home-approved-local/qa.json`, `admin-theme-qa.json`, `frozen-home.json`, `uv-lock.log`, `capture.json`, `html.log`, `unit.log`. Kiểm thử dùng Chromium mô phỏng kích thước, chưa phải thử thiết bị Safari/iPhone vật lý.

Preview dùng `E:/vinprint/outputs/home-layout-fix/dist`, cổng4183. Không cập nhật vinprint.vn, cấu hình quản trị, dữ liệu cửa hàng hoặc dịch vụ Muse.

## Xuất bản và hoàn tác

Chỉ merge/xuất bản khi chủ duyệt đúng SHA của PR và các kiểm tra bắt buộc đạt. Sau xuất bản kiểm lại homepage desktop/mobile, chọn mẫu, bộ lọc, báo giá, máy tính giá và các vùng giữ nguyên. Nếu cần hoàn tác, tạo PR revert commit thay đổi này để về giao diện sau PR66 tại `a8833f2c730cb77d136ca33e6f8f04654816299e`; không ghi đè cấu hình quản trị hoặc nội dung cửa hàng.
