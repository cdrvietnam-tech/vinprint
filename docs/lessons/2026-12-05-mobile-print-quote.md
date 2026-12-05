# Nút báo giá phải dùng cùng thông số với form đang nhập
- Issue/PR: VinPrint #53 / PR52.
- Vấn đề: nút liên hệ chung dễ bỏ qua thông số trên trang; form dịch vụ cũ hiện đồng thời mọi lựa chọn trên mobile.
- Nguyên nhân: các điểm vào báo giá không dùng chung hành động submit của form; áp dụng bố cục tất cả ô nhập mà chưa đo chiều cao mặc định.
- Sửa: form có ID riêng; nút cố định dùng thuộc tính form, nút header gọi requestSubmit qua prop chỉ dành cho trang dịch vụ. Giấy/gia công ở details vẫn giữ state khi đóng. Đưa tình trạng file vào cùng bản yêu cầu.
- Nghiệm thu chưa đạt trong bản thử đầu: form360px cao744,28px do nhãn giá lặp và hướng dẫn nhỏ lặp ở các ô. Bỏ phần trùng, form mặc định còn633,91px; không nới ngưỡng700px của kiểm tra.
- Chặn bằng: scripts/verify-print-service-ux.cjs kiểm8 trường hợp ở360/390/768/1440px, chiều cao<700px trên mobile, giữ giấy/kích thước/số lượng qua nút dưới/đầu trang, cả3 trạng thái file và3 ảnh so sánh; chọn dịch vụ mới không mang thông số cũ. Không gửi tin.
- Áp dụng chung: form có nhiều nút hành động bên ngoài; đo chiều cao phần mặc định và nghiệm thu state, không chỉ kiểm tràn ngang.
