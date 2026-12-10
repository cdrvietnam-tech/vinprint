# Lịch để bàn lò xo — triển khai local theo demo đã duyệt

Issue: https://github.com/cdrvietnam-tech/vinprint/issues/54. Base: main PR52, d769b94e301a2b2aa9542c06c2273bc4755016c5. Không merge/deploy hoặc thay dữ liệu production.

## Trang chính và nội dung con
- `/in-lich-de-ban`: banner đỏ với3cuốn lịch, hai hành động; dải3lợi ích;3thẻ mẫu; khối đã có file theo đúng thứ tự trong demo. Nội dung quy cách/file/form/FAQ đặt phía dưới để không làm lệch phần đầu đã duyệt.
- `/in-lich-de-ban/phong-canh`: bộ ảnh, vùng ảnh/ngày tháng, logo, thứ tự tháng; file và FAQ riêng.
- `/in-lich-de-ban/doanh-nghiep`: bộ nhận diện, nội dung từng tờ, phần ép kim, file và FAQ riêng.
- `/in-lich-de-ban/toi-gian`: độ rõ chữ, khoảng trống, vùng ghi chú/giấy, họa tiết, file và FAQ riêng.

Mỗi thẻ ảnh/tiêu đề mở được trang con; nút chọn mẫu mở yêu cầu đúng LD-01/02/03. Form chọn mẫu, năm, khổ, số cuốn, số tờ gồm bìa, giấy, gia công, lò xo, tình trạng file và ghi chú. Header/sidebar/mobile dùng cùng form, giữ các thông số đã nhập. Không áp dụng bảng giá tem, không tự gửi Zalo hoặc tạo đơn.

Giá và thời gian chưa niêm yết. Hình ảnh là minh họa AI; phần ngày tháng trong ảnh không dùng làm file in. Nội dung nhắc kiểm đúng năm, thứ/ngày, lịch âm/ngày lễ nếu cần, toàn bộ trang, chiều lật, vùng đục lỗ/cắt và phần gia công trước khi sản xuất.

## Đồng bộ
Nối vào sản phẩm (24sản phẩm/dịch vụ), bộ lọc văn phòng, tìm kiếm có/không dấu, trang quảng cáo và danh mục cũ. Bốn URL có canonical/metadata/Service+FAQ+Breadcrumb schema, sitemap/llms.txt;4ảnh có mục quản trị và preview240/480/768. Không thêm mục hoặc đổi hình/logo thanh bên, không thay header/bìa trang chủ.

## Đối chiếu demo
Ở1536×1024, local hero x245/y122/w1269/h356; benefits y494/h54; thẻ y638/h279,27; callout y935,27/h76. Reference hero y122/h356, benefits y494/h54, thẻ khoảngy634/h280, callout khoảngy934/h76. Giữ sidebar thật223px thay vì vẽ lại sidebar238px trong ảnh AI, nên lề nội dung local x245 thay vì258. Đối chiếu ảnh cùng khung tại docs/evidence/desk-calendar/.

Mobile chuyển copy trước, ảnh sau, giữ cả3cuốn trong khung; ba thẻ xếp dọc. Header/logo/sidebar theo shell hiện có. Phát hiện icon bị kéo lớn ở trang con: nút179,98px/icon157,98px khi bỏ rulechặn, sau sửa44px/18px; kiểm hồi quy giữ trong harness.

## Nghiệm thu
Build vinext, TypeScript, lint;55HTML/Facebook;132unit;6operator;4approval-boundary;content audit31bài.16tổ hợp4trang×360/390/768/1536px:200,1H1,canonical/schema khớpFAQ,ảnh giải mã,không tràn/lỗiJS;kiểm3mẫu,form/header/mobile giữ năm/khổ/sốcuốn/sốtờ/giấy/lòxo,không dínhMT07;URLlạ404;không gửi tin.27lượt hồi quy8dịchvụ cũ/danhmục đạt. Đối chiếu live/local logo/sidebar/hero trang chủ ở390/1536px vàhashảnh/logo không đổi,themeTết;4ảnh mới đăng ký quản trị.

## Duyệt và hoàn tác
Local http://127.0.0.1:4183/in-lich-de-ban. Cần chủ duyệt exacthead của PR trước merge; merge main tự kích hoạt Cloudflare xuất bản. Khôi phục qua PR revert gói này, không reset dữ liệu quản trị hoặc DNS. Board thiếu read:project theo lần kiểm trước; chủ đã cho tiếp tục local, không tuyên bố cập nhật Board.
