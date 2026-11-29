# Trang chủ theo demo bảng giá và quy trình — 29/11/2026

Issue: https://github.com/cdrvietnam-tech/muse-aistudio/issues/183. Gộp vào PR43 đang chờ duyệt cùng header Công cụ/sticky (Issue182); chưa merge hoặc xuất bản.

## Bố cục cuối
- Bảng giá: hai cột desktop, tính nhanh bên trái; ảnh tem Tết và 4 nhóm bảng giá thành lưới2×2 bên phải. Giá tạm tính lớn, nút gửi yêu cầu rõ; không dùng ảnh demo UI thay code.
- Màn hình nhỏ: một cột, calculator trước; 4 nhóm vẫn2×2, không phải trượt ngang. Chọn nhóm mở giá/điều kiện tương ứng; có liên kết ảnh bảng giá gốc, bật phóng lớn khi JavaScript chạy và vẫn có href thật trong HTML.
- Chi tiết ban đầu thu gọn theo demo mới đã được chủ chọn; nội dung giá và điều kiện đầy đủ vẫn có trong HTML. Không bịa thêm đơn giá. Calculator chỉ tính decal giấy theo bảng quản trị; vật liệu khác giữ báo giá theo file.
- Quy trình: 5 biểu tượng nối ngang ở màn hình rộng, timeline dọc ở màn hình<=1000px; giữ nguyên tiêu đề, bước và nội dung quản trị. Thêm CTA tư vấn khi chưa có file và đường dẫn hướng dẫn đo/chất liệu/cách cắt.
- Giữ ảnh bìa, khu chọn mẫu và theme Tết. Nút Công cụ/menu cố định từ phần đầu PR43 vẫn giữ. Không triển khai login/VIP, không ghi nội dung quản trị/R2 hay thay khóa riêng.
- Ảnh sản phẩm mới là minh họa AI50.224byte,1200×400WebP, lazy load. Prompt/công cụ: pricing-photo-prompt.json; không cắt cả ảnh demo vào website. Chữ sử dụng font hiện có để đồng bộ trang.

## Nghiệm thu
- Build, TypeScript, ESLint đạt; 48HTML/109unit/6operator tests đạt; content audit31bài và agent guard đạt.
- scripts/verify-pricing-process.cjs: baseline online cũ đỏ vì chưa có bố cục mới; bản local đạt7viewport360/390/430/768/1024/1440/1920. Lưới nhóm2×2, timeline đúng hướng, ảnh tải được, giữ nguyên mô tả bước từ API, bấm tab và bàn phím mở đúng giá, ảnh bảng gốc và cả2CTA tư vấn mở form đúng sản phẩm. Anchor bảng giá ở~88px, dưới header64/70px.
- scripts/verify-home-layout.cjs đạt7viewport360/390/768/1024/1280/1440/1920: bốn tab, sáu vật liệu, tổng giá giấy và số lượng sang form đúng, chuyển vật liệu khác không đem giá giấy theo; sidebar/menu mobile, bìa và theme Tết đạt, không tràn ngang/không lỗi JavaScript.
- Bảng giá desktop ban đầu quá cao1004px tại1440; đã thu gọn chi tiết theo thao tác chọn nhóm, không nới chuẩn nghiệm thu850px. Cuối cùng1280=845px,1440/1920=827px. Mobile390=1374px, giữ kích thước nút và chữ đọc được; không khẳng định mobile ngắn hơn bản trước vì thêm ảnh và cách chọn mới.
- AssertionHTML cũ yêu cầu alt của thumbnail; thiết kế mới không hiển thị thumbnail mặc định nên đổi sang kiểm href ảnh gốc và tên truy cập của liên kết. Vẫn giữ kiểm cả4ảnh và nội dung giá/điều kiện, không bỏ bảo đảm xem bảng gốc.
- Bằng chứng trước/sau: docs/evidence/pricing-process. Ảnh chụp dài ẩn các lớp thanh cố định để không che nội dung. Không gửi Zalo/tin nhắn thật.

## Xuất bản
Cần chủ duyệt exact head mới của PR43 cho phạm vi header + bố cục hai phần. Main tự triển khai Cloudflare. Chưa đổi bản online (vẫn PR42 merge86816d0). Có thể revert PR để hoàn tác, không migration hoặc thay dữ liệu quản trị.
