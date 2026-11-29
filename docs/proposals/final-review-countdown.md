# Rà soát cuối và bổ sung đếm ngược Tết — 29/11/2026

Issues: https://github.com/cdrvietnam-tech/muse-aistudio/issues/184 và https://github.com/cdrvietnam-tech/muse-aistudio/issues/185. Bổ sung vào PR43 đang chờ duyệt; chưa merge/xuất bản. Online vẫn PR42 merge86816d0b79002ecf2381c1623f5ac96532066ec3.

## Phát hiện và sửa
1. Banner ở1024px có nút cao24px, chữ/nút theo cqw nhỏ khó đọc;1440px nút36px. Đặt vùng bấm tối thiểu44px, cỡ tiêu đề tối thiểu30px trên desktop, điều chỉnh chiều cao và chuyển ảnh có gradient mượt ở màn hình trung gian. Giữ nguyên byte ảnh bìa, ảnh được hiển thị theo tỷ lệ gốc, không kéo méo. Mobile giữ bố cục cũ, tăng nút40→44px.
2. Công cụ mobile là một dải11nút kéo ngang, chỉ nhìn thấy vài công cụ. Thay bằng select có nhóm trên màn hình<=800px; desktop vẫn sidebar. Chọn công cụ giữ URL, cuộn tới vùng làm việc. Không tự nạp PTS hoặc mở file.
3. Khách có kết quả công cụ nhưng CTA đặt in nằm ngoài vùng kết quả. Thêm hướng dẫn và nút gửi fileZalo ngay cạnh kết quả; header công cụ có logo thật, Trang chủ và Gửi file đặt in, sticky khi cuộn. Khách vẫn tải file rồi đính kèm trong Zalo; không tự truyền file hoặc gửi tin.
4. Các input/select công cụ có chữ nhỏ dễ gây phóng to trên iPhone: đặt16px và vùng bấm44px. Chủ đề Tết tự xuống hàng trên mobile; anchor section/h2 có khoảng tránh header cố định.
5. Thêm đồng hồ Ngày/Giờ/Phút/Giây tới mùng1Tết theo00:00giờViệtNam ngày06/02/2027, lấy từ TET_SEASON.newYear đang dùng. Không đổi lịch xưởng/hạn nhận đơn. Bỏ badge số ngày hạn in ở cùng khối để không nhầm hai bộ đếm; vẫn ghi đầy đủ hạn nhậnin29/01 và ngàynghỉ30/01.
6. Đếm ngược cập nhật trên máy khách, không API từng giây; không aria-live đọc mỗi giây. Một nhịp giờ cho đồng hồ và lịch nhận đơn, dọn timer khi rời trang. Qua giao thừa chuyển lời chúc7ngày rồi ẩn, không số âm. Chỉ bật đồng hồ khi themeTết; không sửa các theme khác. Mobile gọn mô tả lợi ích lặp, khu chọn mẫu vẫn lên trước1000px.

## Bằng chứng
- Audit trước/sau12trang×3viewport390/1024/1440=36trườnghợp: trang chủ, sản phẩm, tem giấy, hologram, kho mẫu, danh mụckhổlớn,standee,côngcụ,nềnCDR,hướngdẫn,lienhe,blog. Bản cuối36/36status200, đúngchiềurộng, không lỗiJS, anchorhỏng hoặc nút không tên trong các trang đã kiểm. Đồ họaSVG crop không bị tính nhầm thành tràn document.
- verify-final-review.cjs đạt8viewport360–1920: CTA44px, chữ banner đọc được, cam kết cách nút>=8px, chủ đềTết không bị cắt; công cụ/select/header. Nén và tải WebP thật ở390/1440, file320×240đúng bản thử, đủ đường đặtin. Không gọi POSTtácvụAI.
- verify-tet-countdown.cjs đạt6viewport, kiểm nhịp giây và giao thừa bằng clock mô phỏng: target00:00+07:00, số khôngâm, không nhầm hạn in, greeting đúng, không lỗiJS; kho mẫu ở360/390/430 bắt đầu955/927/917px.
- verify-unified-picker.cjs đạt7viewport360–1920 sau ghép đồng hồ: chọn4mẫu/ảnhlớn/briefđúng/khóacuộn/nútđóngmànhìnhthấp. verify-catalog-mobile.cjs đạt6viewport khi áp dụng header/anchor mới; menuđặtin và material/code/ảnh mẫu vẫn đúng. Giá, nội dung quản trị, ảnh bìa và themeTết giữ nguyên.
- Build/TypeScript/ESLint đạt;48HTML/111unit/6operator tests đạt; contentaudit31bài/agentguard đạt. Hai unit mới kiểm mốc giờ, chuyển đơn vị,1mscuối, giao thừa và hết mùa.
- Kiểm ảnh nén bằng metadata của file tải, không lấy naturalWidth trình duyệt làm kích thước file vì srcset có thể điều chỉnh mật độ. Test vẫn yêu cầu đúng320×240 và chữ kýWebP.
- Ảnh/JSON: docs/evidence/final-review. Bộ đếm trong ảnh là thời gian thử cố định để nghiệm thu, không phải thời gian khách sẽ thấy khi mở web.

## Nguồn ngày và giới hạn
Nguồn đối chiếu mùng1: kế hoạch năm học ĐHKHTN, trang1 ghi06/02/2027mùng1: https://www.ctda.hcmus.edu.vn/wp-content/uploads/2026/07/CTDA_Ke-hoach-nam-2026-2027-2.pdf . Không dùng lịch nghỉ của cơ quan khác làm lịch nghỉ xưởng.

Đây là kiểm thử viewport trên Edge headless, không khẳng định đã thử trên điện thoại vật lý hoặc Safari. Không gửi tinZalo thật. Không chạy lại tác vụAI trả phí/đườngMuse/CDR chuyểnfile/Photopea; đã kiểm lối vào, chọn công cụ, trạng thái ban đầu và nén/tải tại thiết bị. Không có dữ liệu GSC/GA4 mới để kết luận SEO/đơn hàng hoặc tốc độ thực tế.

## Xuất bản
Cần chủ duyệt exact head mới cho toàn bộ PR43: header, bảnggiá/quytrình, auditpolish và đồnghồTết. Main tự triển khai Cloudflare. Revert PR có thể hoàn tác, không migration, không R2write, không đổi khóa hoặc restartMuse. Project chưa chuyển cột vì thiếu read:project; tiếp tục local theo quyền chủ đã cấp, chưa đánh dấu các IssueDone trước khi xuất bản/kiểm thực tế.
