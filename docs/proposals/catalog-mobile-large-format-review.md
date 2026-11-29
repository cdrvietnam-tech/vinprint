# Sản phẩm và kho mẫu mobile — bản duyệt 29/11/2026

Issue: https://github.com/cdrvietnam-tech/muse-aistudio/issues/181

## Phạm vi
- Giữ theme Tết, ảnh bìa, bảng giá tem và dữ liệu quản trị đang dùng. Không ghi API/R2 hay gửi tin cho khách. Bản online vẫn ở PR41; đây là đề xuất chưa xuất bản.
- `/san-pham`: nhóm tất cả / tem nhãn / in khổ lớn, tìm theo tên và vật liệu, lọc ứng dụng; CTA báo giá ngay trên thẻ và liên kết quy cách riêng.
- `/mau-tem-moi`: mẫu tem hai cột trên điện thoại, tìm tên/mã mẫu, lọc gọn bằng select; nhóm mẫu khổ lớn riêng tại `?loai=kho-lon`. Giữ toàn bộ 9 mẫu hiện có.
- Bổ sung `/in-kho-lon` và 4 trang: `/banner-bang-ron`, `/standee`, `/menu-formex`, `/hashtag-cam-tay` dưới đường dẫn này. Có hướng dẫn thông số, chuẩn bị file, FAQ và nút báo giá. Sitemap/canonical/Service schema khớp trang, không tạo Offers hoặc giá giả.
- Bốn ảnh minh họa AI Tết mới, tổng 317.596 byte; không kéo giãn hình. Prompt và nguồn ảnh tại `large-format-image-prompts.json`. Ảnh không được trình bày như đơn hàng đã sản xuất.
- Menu formex hỗ trợ tìm bằng “fomex”. Vật liệu chọn sẵn đúng dịch vụ: bạt hiflex, PP cán màng hoặc Formex; giá xác nhận theo kích thước, số lượng, vật liệu và gia công. Không tự đặt mức giá hay cam kết năng lực xưởng.
- Form dùng chung giảm một bước: không ép nhập kích thước, không mặc định 500; giữ đúng sản phẩm, vật liệu, mã và ảnh mẫu trong nội dung gửi Zalo. Đóng được ở màn hình thấp, khóa cuộn nền khi mở. Thanh gọi/Zalo giữ cố định; trang khổ lớn có nút “Quy cách”.

## Bằng chứng trước/sau
| Đo tại 390px | Online trước sửa | Demo |
|---|---:|---:|
| Vị trí thẻ sản phẩm đầu | 663px | 567px |
| Vị trí mẫu đầu | 594px | 530px |
| Chiều cao kho mẫu | 6.489px | 2.783px |
| Cột mẫu | 1 | 2 |

- 1024px: trước document rộng 1086px, sau đúng 1024px. Sáu kích thước 360/390/430/768/1024/1440 không tràn ngang.
- Tổng chiều cao sản phẩm tăng do thêm 4 dịch vụ; không dùng chỉ số đó làm bằng chứng gọn hơn. Khách có thể chọn nhóm để bỏ qua danh mục khác.
- Red browser trên bản online cũ không có 3 nhóm danh mục; form cũ yêu cầu kích thước và mặc định 500. Bản mới đạt các điều kiện chọn mẫu/vật liệu/gửi brief tại cả sáu kích thước.
- 390×430: đóng hộp báo giá vẫn nằm trong màn hình, Esc trả cuộn trang. Clipboard/window.open được mock khi kiểm nội dung và Zalo URL; không gửi tin nhắn thật.
- Ảnh bằng chứng đã chờ decode; ảnh dài ẩn thanh cố định để không che nội dung trong ảnh ghép. Giao diện chạy vẫn có thanh gọi/Zalo.

## Kiểm tra
- Build, TypeScript và ESLint đạt.
- HTML: 48/48; unit: 109/109; operator: 6/6; content audit: 31 bài đạt điều kiện hiện hành.
- Browser danh mục/kho mẫu: 6 kích thước, không lỗi JavaScript; tìm “menu fomex”, MT05, chọn đúng vật liệu/mẫu; chốt hashtag giữ KF-HASHTAG và URL ảnh.
- Hồi quy trang chủ: 7 kích thước 360–1920, giữ theme Tết, bộ chọn 4 chất liệu, bảng giá và kho mẫu đầy đủ.
- Lần HTML đầu phát hiện thiếu liên kết so sánh chất liệu sau khi viết lại danh mục; đã trả lại liên kết, chạy lại đủ 48 đạt. Lỗi chờ close event của native dialog trong harness được sửa bằng đợi sự kiện hoàn tất, không bỏ assert khóa cuộn.

## Nguồn kỹ thuật
Palram: https://www.palram.com/product/palight-pvc-flat-sheets/ — đối chiếu ứng dụng PVC foam cho bảng/hiển thị, không khẳng định VinPrint sử dụng thương hiệu này. Không sao chép bảng giá hoặc nhận claim đối thủ làm năng lực của xưởng.

## Xuất bản và hoàn tác
Main tự triển khai Cloudflare. Cần chủ duyệt đúng head PR trước merge/xuất bản theo AGENTS.md. Chưa đổi theme hoặc cấu hình bí mật. Hoàn tác bằng revert PR; không có migration hay thay đổi dữ liệu quản trị. Các đường dẫn mới sau khi xuất bản cần được đánh giá riêng nếu gỡ, tránh xóa URL đã được index tùy tiện.
