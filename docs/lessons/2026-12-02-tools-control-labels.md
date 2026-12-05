# Tên truy cập cho bộ chọn công cụ và định dạng
- Issue: cdrvietnam-tech/muse-aistudio#190.
- Triệu chứng: kiểm thử getByLabel("Định dạng", exact:true) không tìm thấy bộ chọn dù nhãn nhìn thấy đúng.
- Nguyên nhân: label bọc select làm tên được tính kèm nội dung option; bộ chọn công cụ mobile cũng có cấu trúc này.
- Sửa: đặt aria-label riêng cho Định dạng ảnh, Kích thước ảnh, Độ phân giải PDF và Chọn công cụ xử lý file; giữ nhãn hiển thị đúng mẫu.
- Chặn bằng: scripts/verify-tools-approved-layout.cjs thao tác các select theo tên exact và chạy nén/resize/PDF thật; test đã đạt sau sửa.
- Áp dụng chung: form dùng nhãn lồng select; kiểm tên truy cập thực trong trình duyệt, không chỉ nhìn chữ cạnh ô nhập.

- 04/12/2026, VinPrint Issue #51: form dịch vụ mới cũng dùng label lồng select. Tên theo role đã đúng nhưng getByLabel exact vẫn tính cả option; bổ sung aria-label rõ cho bốn bộ chọn. `scripts/verify-print-services.cjs` chọn giấy/gia công theo tên exact ở360/390/1440px, kiểm lựa chọn đi vào báo giá. Kiểm cũ chỉ bao phủ trang công cụ nên chưa chặn được form mới.
