# Đồng bộ các tab sản phẩm — bản duyệt

## Kết quả rà soát
Nguồn chuẩn trước thay đổi là PR45/main c4bee37a68e829a0aa7e5c02268928d3108af5bf đang chạy online. Audit Playwright 390px lưu ở `docs/evidence/product-visuals/before.json`.

- 10 trang tem: mỗi trang có 1 ảnh đầu và 3 ảnh liên quan, nhưng không có ảnh trong phần ứng dụng; ảnh đầu bị cắt khung 3:2. Nay có khung ảnh giữ tỷ lệ, mở lớn và thêm 1 ảnh ứng dụng riêng có mã mẫu.
- Tab quảng cáo trên trang chủ: 6 ô chỉ có biểu tượng và 1 ảnh chung. Nay có 6 ảnh đúng loại, thẻ chọn mẫu và trang `/an-pham-quang-cao`; liên kết sidebar các trang dẫn về cùng danh mục này. URL lọc cũ vẫn hoạt động.
- Tab kim loại chỉ hiện mẫu vàng ở nhóm nổi bật, bạc/hologram nằm trong liên kết chữ. Nay lọc kim loại có thêm ảnh bạc và hologram; nhãn và sticker cũng có ảnh theo nhóm thay vì chỉ liên kết chữ. Không thêm toàn bộ ảnh vào trang chủ mặc định.
- Khổ lớn: 4 dịch vụ đã có ảnh phù hợp; giữ ảnh, thêm xem lớn và thống nhất phần quy cách, file duyệt, CTA. Không tạo thêm ảnh giống nhau không cần thiết.

## Bố cục và thông tin
Theo phong cách trang tem hộp/túi: nền kem, viền đỏ nhạt, tiêu đề đỏ, ảnh ứng dụng thật về hình thức nhưng ghi rõ minh họa AI, nút đỏ rõ ràng. Ảnh đầu tải ưu tiên, các ảnh sau tải lười; toàn bộ ảnh giữ tỷ lệ. Mobile một cột cho hero/ảnh ứng dụng, hai cột cho danh mục; desktop chia ảnh và phần chọn mẫu.

Giữ nội dung hướng dẫn, FAQ, liên hệ quản trị, giá và Offer hiện có. Product/Service schema bổ sung ảnh ứng dụng; canonical các trang cũ giữ nguyên, trang quảng cáo mới có canonical và sitemap. Ảnh xuất hiện trong catalog quản trị theo đúng nhóm. Không sửa API/media/theme, không thêm login/VIP.

Bổ sung 10 ảnh AI mới và 3 bản nén từ ảnh sẵn có, tổng 987.068 byte, không tải tất cả trên một trang. Prompt/nguồn file ở `product-visual-prompts.json`. Ảnh không phải đơn hàng đã sản xuất; không dùng chữ mẫu AI làm thông tin pháp lý/tem phụ; không mặc định tem niêm phong là chống giả.

## Báo giá đúng ngữ cảnh
Chọn ảnh chuyển đúng sản phẩm, mã mẫu, URL ảnh và vật liệu vào form; không kế thừa kích thước cũ hoặc tự bịa giá. Báo giá chung ở khung trang xóa ngữ cảnh mẫu cũ, giữ số lượng/liên hệ khách nhập. Lỗi cũ được tái hiện bằng bản nháp giả ở web PR45: OLD/5 cm; local xóa đúng, giữ 750. Xem `generic-quote-regression.json` và bài học `docs/lessons/2026-12-01-generic-quote-context.md`.

## Kiểm chứng
- Build, TypeScript và ESLint đạt trên build mirror; HTML/integration 52/52; unit 116/116.
- Operator 6/6, approval boundary 4/4, audit 31 bài, Agent guard đạt.
- Playwright 44 tổ hợp: 16 route ở 390/1440px và các trang tiêu biểu ở 360/430/768/1024px. Không tràn ngang, 1 H1, canonical đúng, theme tet, không lỗi JS; chọn mẫu, báo giá chung, ảnh phóng lớn đóng được trên màn hình thấp. Kiểm tab lọc trang chủ và gửi brief Zalo bằng mock, không gửi tin, chặn analytics.
- Ảnh đối chiếu: `docs/evidence/product-visuals/`. Bản tem hộp/túi PR45 được giữ nguyên.
- Một lượt unit ở checkout không có dist báo lỗi môi trường; đã chạy lại đầy đủ ở mirror chứa build và đạt. Không tính lượt lỗi là đạt.

## Phạm vi duyệt và hoàn tác
Chưa merge/xuất bản. Chủ duyệt đúng head PR mới trước merge; main tự deploy khi merge. Hoàn tác bằng revert PR. Không đổi dịch vụ Muse/server/tunnel hoặc cấu hình production. Issue cdrvietnam-tech/muse-aistudio#188; GitHub Project vẫn thiếu read:project, chưa đổi cột Board.
