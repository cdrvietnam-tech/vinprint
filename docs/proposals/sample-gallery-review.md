# Mẫu tem tham khảo — bản duyệt local

Issue: https://github.com/cdrvietnam-tech/muse-aistudio/issues/173

- Trang chủ: http://127.0.0.1:4181/#mau-thuc-te
- Kho mẫu: http://127.0.0.1:4181/mau-tem-moi
- Trang chủ gợi ý 4 mẫu; kho mẫu có 9 mẫu tem trong 5 nhóm ứng dụng.
- Ảnh giữ tỷ lệ, mở lớn; chọn mẫu, nhập kích thước/số lượng và sao chép nội dung để gửi Zalo. Không tạo đơn hoặc báo giá tự động.
- Giữ thanh bên, ảnh bìa và theme Tết. Chưa xuất bản.

## Nội dung quản trị

Tên/nhóm mẫu được đối chiếu với ảnh đang công khai. Voucher, card visit và tờ rơi vẫn được giữ trong dữ liệu, chỉ không hiện trong kho tem. Đề xuất metadata ở `sample-gallery-content.json` chưa áp dụng production; trước khi áp dụng phải sao lưu, so khớp dữ liệu trước sửa và SHA256 ảnh để bảo vệ thay đổi mới của quản trị viên. Bản local dùng bộ dữ liệu đề xuất này.

## Xác minh

3 kiểm thử mô hình dữ liệu, 45 kiểm thử HTML/Facebook, TypeScript và ESLint đạt. Kiểm thử trình duyệt xác nhận bộ lọc, hộp xem mẫu, sao chép yêu cầu, liên kết Zalo, Escape, trạng thái rỗng do admin và màn hình 390px không tràn ngang.

```json
{
  "homeCards": 4,
  "homeDialog": true,
  "libraryCards": 9,
  "filters": true,
  "dialogCopyAndEscape": true,
  "mobile390": true,
  "emptyAdminPreserved": true,
  "pageErrors": []
}
```

## Bộ ảnh mới

Theo phản hồi chủ dự án: thay đủ 9 ảnh trong kho tem bằng ảnh minh họa AI mới, không thay hero hay các vùng ảnh ngoài kho tem. Nền kem, đỏ burgundy, điểm vàng; tập trung ứng dụng và chất liệu, không headline quảng cáo. Built-in image_gen, prompt và đường dẫn ảnh ở `sample-gallery-image-manifest.json`; tổng WebP 973874 byte, mỗi ảnh không quá 149182 byte. Ảnh gốc giữ riêng, không xóa ảnh cũ. Cấu hình thay src chỉ đang ở preview; xuất bản cần áp dụng manifest sau khi so khớp bản cũ.

## Gói triển khai sau khi được duyệt

1. Merge đúng head PR đã được chủ dự án duyệt; chờ build domain thật thành công, kiểm tra 9 static WebP trả200. Main tự xuất bản, không chạy deploy thứ hai.
2. Chạy `node scripts/prepare-sample-gallery-migration.mjs <thư-mục-biên-nhận-mới>` ngay trước bước ghi. Script chỉ đọc domain thật, đối chiếu toàn bộ metadata/thứ tự/ID và SHA256 ảnh với snapshot trước sửa; dừng khi có thay đổi, không ghi đè bản sao lưu đã có. Không tự tái tạo mẫu bị xóa hoặc sửa của quản trị viên.
3. Khi có duyệt bao gồm dữ liệu ảnh: trong thời gian không chỉnh gallery bằng admin, sao lưu đúng object `collections/manifests/gallery.json` của binding HERO_IMAGES, lưu nguyên object cũ và ETag. So khớp lại toàn bộ gallery ngay trước khi ghi; thay object manifest bằng `gallery-after.json` đã sinh. Không dùng API upload PUT: API này ghi đè bytes ảnh cũ và đổi src, làm mất đường dẫn nhận diện minh họa AI. Không đổi manifest hero/hot-products/theme/site-content, không xóa assets cũ.
4. Kiểm chứng domain thật: đủ9mẫu tem, voucher/card/tờ rơi không nằm trong nhóm tem nhưng vẫn có trong dữ liệu; ảnh mới tải200, nhãnAI, dialog, Zalo, mobile390 và theme Tết. Ghi biên nhận.
5. Hoàn tác giao diện bằng commit revert qua PR; hoàn tác dữ liệu bằng object manifest cũ sau khi so khớp gallery đang chạy vẫn đúng bản vừa áp dụng. Nếu admin đã sửa sau xuất bản, đối chiếu từng mục trước khi khôi phục.

Lưu ý: script chuẩn bị chỉ đọc, không có quyền ghi production. Bước ghi object hiện tại chưa có cơ chế CAS trong repo, nên phải tránh chỉnh quản trị đồng thời; nếu phát hiện xung đột thì dừng, chuẩn bị lại diff và xin duyệt phần thay đổi. Metadata API xác nhận productionWrites=0 ở bản chuẩn bị.

## Kết quả cuối

- Build mới đạt; 90/90 test TypeScript, 45/45 HTML/Facebook, 6 operator, 4 review gate; TypeScript và lint toàn phạm vi đạt.
- Playwright desktop/390px: lọc, chọn mẫu, ảnh lớn, copy, Zalo, Escape, admin rỗng không bị khôi phục đều đạt. 9/9 ảnh vuông tải được và có nhãnAI.
- Danh mục quản trị đăng ký9ảnh dưới nhóm Mẫu tem tham khảo · Minh họa AI. Bằng chứng ở `docs/evidence/sample-gallery/`.
- Chưa merge, chưa ghi dữ liệu hoặc xuất bản production.
