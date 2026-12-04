> Bản ghi v1, đã bị chủ phản hồi chưa giống demo. Bản hiệu chỉnh và đối chiếu mới ở [lucky-envelope-match.md](lucky-envelope-match.md).

# In bao lì xì — local theo mẫu chủ duyệt

Issue: https://github.com/cdrvietnam-tech/muse-aistudio/issues/191
Base: main ec57378e71160b117fc2f98e4bd5bfb7902fe6ec (PR48 đã xuất bản). Chủ chỉ duyệt triển khai local ngày04/12/2026; chưa có quyền merge hay xuất bản phần bao lì xì.

## Bố cục và nội dung
- `/in-bao-li-xi`: hero đỏ–kem–vàng, ảnh tay cầm bao lì xì, ba phong cách mẫu, giấy/gia công, form yêu cầu và FAQ. Đỏ#A20B1E, kem#FFF5E7, điểm nhấn vàng#C9964F; dùng font hiện tại của shell để chữ tiếng Việt đồng bộ. Mẫu hình là tham chiếu; không sao chép logo/side đỏ do AI vẽ.
- Logo và mọi ảnh trang trí của thanh bên dùng nguyên StorefrontFrame. Thêm một liên kết In bao lì xì vào menu hiện có; không đổi bề ngang/thứ tự các mục cũ. Có liên kết từ danh mục sản phẩm và Ấn phẩm quảng cáo.
- Bao lì xì là sản phẩm in cả bao, phân biệt với tem dán bao. Không đưa giá, thời gian giao, định lượng giấy hay mức tối thiểu chưa xác nhận. Xưởng xác nhận giấy, nắp/gấp, số mặt in, gia công, thời gian và giá theo yêu cầu.
- Form lưu mẫu, số lượng, kích thước, giấy và gia công khi mở báo giá dùng chung. Nút mobile báo giá trỏ đúng form bao lì xì; các trang khác giữ đích cũ. Logo/file chỉ ghi nhận tên, chưa tải lên; khách được nhắc tự đính kèm qua Zalo. Không có upload máy chủ hay gửi tin tự động.
- Canonical, OG, sitemap và FAQ schema khớp nội dung; ảnh có nhóm quản trị riêng trong image-catalog.json. Không sửa cấu hình theme/API/admin hiện có.

## Ảnh
5 ảnh mới tạo bằng built-in image_gen theo ảnh demo được duyệt. Nguồn và prompt ở `docs/proposals/lucky-envelope-prompts.json`; ảnh dùng ở `public/images/lucky-envelopes-tet/`. Hero1200×800 ~160KB; ảnh còn lại ~49–108KB. Tất cả WebP; hero ưu tiên, ảnh phía dưới tải chậm; không kéo méo. Có nhãn ảnh minh họa AI, không nhận là ảnh đơn hàng thật.

## Kiểm chứng
- Build, TypeScript và lint đạt. Rendered HTML51/51; unit118/118 (có2 kiểm dữ liệu báo giá bao lì xì). Operator boundary6/6; audit nội dung31 bài đạt; Agent guard và git diff check đạt.
- `scripts/verify-lucky-envelope.cjs`: 360/390/430/768/1024/1440px HTTP200, một H1, canonical đúng, ảnh tải đủ, themeTet, không tràn ngang/pageerror. Mẫu LX02,750bao,8×16cm,giấy mỹ thuật,ép kim,tênlogo.pdf giữ nguyên qua form. Kiểm xóa mẫu, file sai và số lượng0. Clipboard/Zalo mô phỏng; không có POST gửi tin/file thật.
- Logo DOM và bề ngang sidebar223px so với trang sản phẩm online không đổi.
- Lỗi nghiệm thu đầu: selector SVG cùng specificity với shell, shell thắng theo thứ tự load. Đã sửa selector scope cao hơn và khóa bằng assert icon<=28px; bổ sung bài học cũ thay vì tạo bản trùng.
- Bằng chứng: `docs/evidence/lucky-envelope/` gồm demo duyệt, ảnh desktop/mobile, form báo giá và results.json. Screenshot fullpage có thanh liên hệ cố định; ảnh viewport phản ánh phần nhìn đầu trang.

## Bàn giao
Local: http://127.0.0.1:4183/in-bao-li-xi . Preview cố ý giữ mở để chủ xem. Board thiếu read:project; Issue đã tạo, chưa thể chuyển Ready/Building/Done. Tiếp tục local theo quyền chủ đã cho trước đây; không nhận Board đã cập nhật.
Chưa xuất bản. Không thay khóa riêng, không khởi động lại Muse5000/tunnel. Khi chủ duyệt phiên bản cụ thể mới merge main; rollback giao diện bằng revert commit thay đổi qua PR được duyệt, không chạm dữ liệu quản trị.
