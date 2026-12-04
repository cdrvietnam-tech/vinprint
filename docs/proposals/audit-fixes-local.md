# Sửa các phát hiện audit — bản local để duyệt

Thẻ việc: [Issue193](https://github.com/cdrvietnam-tech/muse-aistudio/issues/193). Báo cáo trước thuộc QA192, thẻ đó vẫn mở. Nhánh lấy từ main `8c43a990cd010d169195ff53212f0d22bf0bdbd6` sau PR49. Chưa merge, xuất bản hoặc thay DNS.

## Kết quả

1. **Báo giá không dính mẫu cũ.** Yêu cầu mới bỏ mã/ảnh mẫu và kích thước không liên quan. Calculator truyền đủ kích thước “Tròn 5 cm”, vật liệu và số lượng; không áp giá giấy cho nhựa. Giữ liên hệ đã nhập và giữ mẫu khi khách chủ động chọn mẫu đó. Không đổi chính sách lưu bản nháp toàn hệ thống. Kiểm thử trước sửa thất bại với MT-07; sau sửa đạt 6 bài liên quan và kiểm trình duyệt 390/1440px.
2. **Tìm được bao lì xì.** Danh mục có thêm một dịch vụ bao lì xì (tổng 15 dịch vụ). Tìm “lì xì”, “li xi”, “LX01” đều được. Kho mẫu đầy đủ gồm các mẫu MT do quản trị cung cấp và ba mẫu LX từ trang bao đã duyệt. LX mở yêu cầu in cả bao, đúng giấy và gia công. Không phục hồi mẫu MT đã bị ẩn/xóa; `labelSamples` mặc định vẫn chỉ đọc nguồn MT như trước.
3. **Ảnh thẻ nhỏ thật.** Sinh 231 bản dẫn xuất từ 77 ảnh ở bước build, giữ nguyên ảnh gốc. Srcset có URL và kích thước thật; ảnh xem lớn và ảnh SEO vẫn dùng nguồn gốc. Khi có ảnh mới do quản trị thay thế, Worker ưu tiên ảnh đó và trả `no-store`, tránh dùng thumbnail cũ. Trường hợp ảnh tùy chỉnh này có thể tải nguyên bản để bảo toàn nội dung. Bản dẫn xuất chiếm khoảng 5,29 MB trong artifact, được tạo lại khi build và không commit; không nhân đôi danh sách 182 ảnh quản trị. Không thêm dịch vụ resize hoặc thư viện xử lý ảnh vào runtime Worker.
4. **Đầu trang mobile gọn hơn.** Chỉ rút gọn dải lợi ích, đồng hồ và lịch Tết. Nút mở lịch cao 44px vẫn cho xem đủ ngày nhận đơn, ngày nghỉ và cẩm nang. Ở 390px, phần chọn mẫu chuyển từ khoảng 927px lên 768px. Desktop giữ nguyên vị trí; ảnh bìa và khung hero không đổi.
5. **Chuẩn bị www trên local.** Worker có redirect 308 về `https://vinprint.vn`, giữ đường dẫn và tham số. Kiểm thử trước sửa trả 200, sau sửa đúng 308. DNS/Custom Domain chưa được áp dụng; xem [phương án riêng](www-domain-local-plan.md). Không thêm hostname vào cấu hình deploy tự động.

## Những phần giữ nguyên

- Logo (3.614 byte) và bìa (91.534 byte) có SHA-256 giống bản public.
- Nội dung, vị trí và kích thước hero không đổi. Sidebar vẫn 223px trên desktop, 240px ở menu mobile; theme Tết.
- Preview dùng bản sao cấu hình public và gallery đọc bằng GET, chỉ seed vào R2 giả lập local. API site-content local so sánh sâu bằng bản online. Không ghi vào R2 production, giá, lịch nghỉ hay khóa riêng; không khởi động lại Muse5000/tunnel.

## Số đo ảnh nội dung tải ban đầu

Cùng viewport390px, DPR1, browser context mới. Đo `encodedBodySize` của resource loại `img` trước khi ép tải ảnh ngoài màn hình. Hai origin khác mạng/headers nên chỉ so dung lượng ảnh, không coi đây là tổng dung lượng trang hoặc kết luận LCP/CWV. Kho mẫu local có thêm LX và không tải ít ảnh hơn.

| Trang | Public trước | Local sau |
|---|---:|---:|
| `/san-pham` | 1.129.676 B | 67.256 B |
| `/blog` | 1.168.068 B | 78.880 B |
| `/mau-tem-moi` | 973.874 B | 85.528 B |

## Kiểm chứng

- Build, TypeScript và lint đạt, không có warning.
- HTML/Facebook: 55/55; unit: 125/125; operator: 6/6; cổng duyệt: 4/4; audit nội dung 31 bài đạt.
- Browser: 32 trường hợp (8 trang ×360/390/768/1440px): HTTP200, một H1, theme Tết, ảnh decode đủ, không tràn ngang/pageerror.
- Kiểm riêng các luồng báo giá, tìm mẫu, lịch mở/thu gọn và ảnh hero. Không gửi Zalo, tạo đơn hay chạy thêm AI.
- Bằng chứng ở `docs/evidence/audit-fixes-local/`: ảnh trước/sau của báo giá và trang chủ, mẫu LX, cùng các JSON kết quả. Giữ log kiểm thử đỏ trong `.preview` và bổ sung bài học cũ thay vì xóa lịch sử.

## Xem local và giới hạn

Trang chủ: http://127.0.0.1:4183/ . Danh mục: `/san-pham`; kho mẫu: `/mau-tem-moi`. Tải lại bằng Ctrl+F5 để bỏ bundle cũ. Preview cố ý giữ chạy để chủ duyệt. AI trên preview chưa có khóa riêng nên có thể báo bảo trì; gói sửa này không thay cấu hình công cụ AI.

Chủ duyệt đúng head mới merge và xuất bản. Thêm Custom Domain www cần được cho phép riêng và xác minh DNS/TLS trên hệ thống thật. Rollback qua PR revert được duyệt, không reset dữ liệu quản trị hoặc tự gỡ apex/domain/secret. Board vẫn thiếu `read:project` theo quyền local trước đây, không nhận đã chuyển thẻ Ready/Building/Done.
