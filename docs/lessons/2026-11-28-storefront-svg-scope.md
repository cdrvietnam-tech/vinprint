# Giới hạn kích thước icon khi dùng chung khung storefront
- Issue/PR: VinPrint PR #33; GitHub token invalid nên chưa cập nhật thẻ.
- Triệu chứng: mũi tên thẻ bài viết phóng lớn, chữ CTA xuống nhiều dòng sau khi chuyển theme.
- Nguyên nhân gốc: selector `.vinprint-storefront svg` đặt mọi SVG width/height 100%, ghi đè utility 16px của icon.
- Chặn bằng: `scripts/verify-blog-theme.cjs` assert mọi icon SVG trong main <=20px trên toàn bộ URL blog; CSS scoped `.vp-blog-content svg` đặt 16px và không co.
- Áp dụng chung cho: chuyển component vào shell có CSS kế thừa rộng; kiểm ảnh screenshot cùng kích thước thực, không chỉ HTTP200.

- Issue173: component kho mẫu mới dùng Lucide trực tiếp nên SVG lại bị selector nền kéo rộng100%. Ảnh nghiệm thu bắt được mũi tên rất lớn dù luồng click vẫn pass. Đã giới hạn icon .vp-samples svg và thêm assert kích thước <=24px trong harness scripts/verify-sample-gallery.cjs; phải xem screenshot trước bàn giao UI.

- 04/12, Issue191 (bao lì xì): selector trang và shell có cùng specificity nên thứ tự CSS build cho shell thắng, dù đã đặt21px. Dùng `.vinprint-storefront .vp-envelope-page svg` để specificity cao hơn; `scripts/verify-lucky-envelope.cjs` kiểm icon hiển thị <=28px và không tràn ngang360–1440px. Trước sửa fail389px/360px; cần nghiệm thu lại sau sửa.

- Nghiệm thu sau sửa Issue191: sáu bề rộng360/390/430/768/1024/1440px đạt; icon<=28px, không tràn ngang, không pageerror. Bằng chứng `docs/evidence/lucky-envelope/results.json`.

- 10/12/2026, Issue54 trang lịch: icon ArrowRight trong callout/form bị kéo thành khối lớn trên mobile dù JSX đã đặt size17. Khóa width/height/flex-basis18px bằng selector đúng thành phần, không sửa SVG toàn cục. `scripts/verify-desk-calendars.cjs` kiểm nút hành động≤64px và icon≤28px trên cả4 trang ở360/390/768/1536px; không chỉ kiểm HTTP/overflow.

- Bằng chứng10/12: bỏ đúng rule chặn trong CSSOM của bản dựng làm nút callout tăng44→179,98px, icon18→157,98px; khôi phục rule trở lại44px/18px. Lưu ở docs/evidence/desk-calendar/icon-regression.json; ảnh nghiệm thu toàn trang phải cuộn về đầu để stickyheader không nằm giữa ảnh full-page.
