# Gộp khối chọn mẫu và vật liệu trên trang chủ mobile

- Yêu cầu chủ: rà trang chủ online trên điện thoại, gộp Những mẫu tem đang hot và Chọn tem phù hợp với sản phẩm, dùng ảnh Tết vừa tạo; giữ theme Tết.
- Issue: https://github.com/cdrvietnam-tech/muse-aistudio/issues/180.
- Nguồn online/main lúc audit: 5b5b29a36818e7793f57b07ebee183970b0d7e99, đã xuất bản từ PR #40. Bản này là đề xuất mới, chưa merge hoặc xuất bản.

## Những điểm khó đặt in đã xử lý

1. Trước: kho mẫu hot nằm trước bảng giá, còn nhóm chọn chất liệu nằm sau khối giá dài. Khách thấy hai khu chọn nhưng mẫu và vật liệu không cùng một hành động. Sau: một khu Chọn mẫu tem phù hợp, 4 ảnh Tết đã tạo cho giấy/nhựa/trong/ánh kim. Mỗi thẻ nêu ứng dụng, xem ảnh lớn, một nút Chọn mẫu & báo giá, và link quy cách chi tiết.
2. Bấm chọn mở ngay form có đúng ảnh, mã mẫu VP-*, sản phẩm và chất liệu. Bản nháp giữ kích thước/số lượng khách đã nhập; đổi mẫu thay đúng mã/ảnh/vật liệu, không tạo giá hoặc đơn giả.
3. Kho mẫu đầy đủ vẫn tại /mau-tem-moi, giữ bộ ảnh và dữ liệu quản trị. Menu/header Kho mẫu đi thẳng vào thư viện; anchor #mau-thuc-te cũ vẫn đưa tới khu chọn mới. Không còn gọi collection gallery hoặc dựng thêm một dải mẫu riêng trên homepage.
4. Cẩm nang/chủ đề Tết thu gọn dưới details; ngày hạn nhận đơn luôn hiện. Bỏ tab Mẫu Tết trùng chức năng, giữ hero dẫn tới cùng bộ chọn và tab quảng cáo không tự mở báo giá.
5. Mobile: 2 cột, không cần vuốt để xem 4 ảnh; nhóm 6 chất liệu khác và link so sánh xuống hàng, không bị cắt ngang. Nút hành động tối thiểu 44px. Mở form khóa cuộn nền; nút đóng 44px còn thấy khi cuộn, kể cả viewport thấp 390×430.

## Đối chiếu trước/sau

- 390px: nhóm ảnh chọn chất liệu từ y3159 xuống y1065 (sớm hơn khoảng 2094px cuộn). Toàn trang giảm từ 7313 xuống 6910px. Giá vẫn có nút cố định cuối màn hình và nằm ngay sau khu chọn mới; không tuyên bố bảng giá lên sớm hơn trên mobile.
- 360px: nhóm ảnh từ y3226 xuống y1097; toàn trang từ 7462 xuống 7059px.
- Chỉ một khối chọn, 4 ảnh sản phẩm khác nhau; tái sử dụng ảnh đã duyệt, không phát sinh bộ ảnh mới. Bìa giữ nguyên markup; không đổi dữ liệu giá/theme/R2 hoặc cấu hình quản trị.

## Nghiệm thu

- scripts/verify-unified-picker.cjs: bản online cũ thất bại tại One combined picker (0 ≠ 1); local đạt 360/390/430/768/1024/1440/1920px, không tràn ngang, đúng theme tet.
- 4 lựa chọn báo giá đúng mã/ảnh/vật liệu; xem ảnh lớn rồi dùng mẫu; số lượng 500 vẫn giữ khi đổi mẫu; khóa cuộn nền và đóng được trên 390×430; quảng cáo đúng luồng; thư viện đầy đủ và form MT-* vẫn hoạt động, hologram giữ nền sáng.
- scripts/verify-home-layout.cjs đạt hồi quy banner, 6 chất liệu tính giá, 4 tab giá, sidebar và menu/contact mobile.
- 107 unit, 47 HTML/Facebook, TypeScript, lint toàn app, build, audit nội dung 31 bài, 6 operator test đạt. tests/home-label-picker.test.ts kiểm vật liệu/ảnh/mã mẫu; rendered-html kiểm chỉ một bộ chọn trước bảng giá.
- Ảnh và kết quả: docs/evidence/unified-home-picker. Preview: http://127.0.0.1:4183/. Không gửi liên hệ thử.

## Phát hành và hoàn tác

Main tự deploy sau merge; cần duyệt exact head PR mới. Không bao gồm đăng nhập/VIP hoặc bộ quảng cáo demo 4181. Hoàn tác bằng revert commit qua PR, không cần sửa dữ liệu hoặc theme. Không restart Muse.
