# Khóa phần đã duyệt khi đổi bố cục trang chủ
- Issue/PR: Muse164, VinPrint33.
- Chủ xác nhận bìa local đang được; sau đó yêu cầu thanh trên cùng như cũ, còn lại theo demo. Không áp dụng thanh tìm kiếm hay hero mới trong ảnh đề xuất.
- Chặn bằng: verify-home-layout-approved.cjs đối chiếu markup header/hero với d72e46f, geometry và4viewport; vẫn kiểm quảng cáo, menu, quote và link công cụ.
- Lỗi nghiệm thu mobile: rule dịch vụ4cột có specificity cao hơn rule responsive2cột. Sửa selector responsive cùng mức và thêm assert2cột tại390px; screenshot sau sửa đã kiểm.
- Áp dụng chung: tách rõ vùng đóng băng/vùng thay đổi, kiểm cả mã và ảnh thực tế; giữ dữ liệu quản trị cho khối bị bỏ vào phần lưu trữ.

## Đính chính menu trái — Issue165
- Nguyên nhân: hiểu taskbar là header và tự rút gọn sidebar; kiểm tra cũ khóa sai kỳ vọng 7 mục.
- Chủ xác nhận bằng ảnh: phục hồi 3 nhóm, 16 mục và hình quà Tết. Header/hero và phần nội dung giữ nguyên.
- Chặn bằng scripts/verify-home-layout-approved.cjs: 13 liên kết + 3 nút, 3 tiêu đề nhóm, sidebar-art; kiểm tra desktop/mobile và ảnh thực tế trong docs/evidence/tet-storefront/sidebar-restored.


## 29/11/2026 — gộp mẫu và chất liệu (Issue180)
- Chủ yêu cầu một khu chọn thay cho dải mẫu hot trước giá và thẻ vật liệu sau giá; dùng 4 ảnh Tết từ PR40. Không gộp bằng cách đặt hai danh sách ảnh vào chung một khung: một grid, một CTA chọn mẫu/vật liệu.
- Mẫu cần đi cùng mã, ảnh và material khi mở form; giữ quantity/size của khách nhưng thay đúng sample identity. Chặn bằng tests/home-label-picker.test.ts và verify-unified-picker.cjs.
- Giữ anchor #mau-thuc-te và truy cập thư viện đầy đủ. Homepage không lấy collection gallery nữa; thư viện quản trị không bị xóa/ghi đè.
- Đã đo online trước sửa: ảnh chất liệu y3159 tại390px; sau gộp y1065. Giữ nguyên markup hero/theme/giá. Browser đạt7viewport, cả390×430: khóa cuộn nền và nút đóng còn thấy khi cuộn form.

## 16/12/2026 — CSS tải sau ghi đè tinh chỉnh (VinPrint #60)
- Nguyên nhân: stylesheet dùng chung có specificity bằng CSS component tải sau, khiến công cụ vẫn 6 cột và tab còn nền đỏ dù mã tinh chỉnh đã có.
- Chặn bằng: scope body.vp-refined-layout và kiểm computed grid trong .preview/visual-refine/verify-flows.cjs: 2 cột tại 360/390/768, 3 cột tại 1440. Kiểm ảnh thực tế và khóa geometry logo/sidebar/header/hero bằng capture.cjs.
- Preview packaged Worker cần static asset dispatch cho /images/?vinprint_asset=1; thiếu dispatch dẫn tới fetch fallback lỗi dù file vẫn tồn tại. Kiểm giải mã ảnh và verify-shopee-catalog.cjs đạt sau sửa harness.

## 17/12/2026 — tinh gọn hình thức chưa đủ (#60)
- Phản hồi: giao diện vẫn tạo cảm giác AI dù đã giảm khung/gradient.
- Nguyên nhân: cấu trúc bốn promo giống nhau và ảnh khách minh họa vẫn tạo cảm giác mẫu dựng sẵn; CSS đơn thuần không giải quyết nội dung chứng thực.
- Sửa: nhóm chất liệu thành ảnh/thông tin cạnh nhau; thay chứng thực minh họa bằng liên kết nguồn, bỏ avatar và số liệu không kèm nguồn. Không xóa cấu hình quản trị.
- Chặn: tests/rendered-html.test.mjs kiểm homepage/final CTA không dùng avatar minh họa, có liên kết nguồn và hướng dẫn quy cách; browser kiểm ảnh và luồng báo giá.

## 17/12 — phản hồi bố cục sản phẩm chưa đẹp (#60)
- Nguyên nhân: đưa toàn bộ quy cách dạng bảng vào vùng mua hàng khiến phần đầu quá nặng và CTA xuống thấp; pass chức năng không chứng minh bố cục đạt thẩm mỹ.
- Sửa: rail ảnh phụ dọc, cân lại ảnh/thông tin, quy cách mở theo nhu cầu. Browser verify-dossier.cjs kiểm mở details và luồng báo giá ở4widths; chụp trước khi báo chủ, không tuyên bố đã được duyệt.

## 17/12 — khóa geometry ảnh và SVG ở component demo (#60)
- CSS cũ tác động aspect-ratio và mọi span trong nút ảnh; ảnh có thể decode thành công nhưng khung ảnh co0. SVG có width/height attribute vẫn bị selector toàn trang kéo100%.
- Sửa: scope uv-showcase, đặt rõ kích thước icon bằng CSS, grid/crop sizing độc lập. Chặn verify-dossier.cjs: ảnh hero và crop có kích thước thật, đúng tỉ lệ714/462 và SVG≤24px, cộng ảnh chụp thực tế ở390/1440. Không dùng decode hay HTTP200 làm bằng chứng đủ về hiển thị.

## Phần tư vấn dưới UV DTF — khóa phạm vi CSS (#60)
- Nguyên nhân nghiệm thu chưa đạt: thẻ aside trong nội dung bị CSS sidebar toàn trang dịch ra ngoài màn hình; breakpoint theo viewport chưa tính chiều rộng còn lại khi sidebar vẫn hiện ở768px.
- Sửa: khối tư vấn dùng role=complementary với class riêng, CSS chỉ dưới .uv-article; intro/FAQ chuyển1cột ở≤1000px.
- Chặn: verify-lower.cjs kiểm boundingbox khối Zalo nằm trong viewport, ảnh có kích thước thật và không tràn ngang tại360/390/768/1440; lock-upper.cjs so geometry/text/ảnh header/sidebar/showcase/theme trước-sau. Native FAQ vẫn đủ nội dung khớp schema, kiểm bằng rendered-html.test.mjs.

## 19/12 — cửa sổ ảnh từ demo phải nghiệm thu bằng hình (#62)
- Kiểm crop nằm trong kích thước nguồn chưa đủ: ảnh bài viết tem vàng có biểu tượng UI trong chính artboard demo.
- Thu ngắn khung crop để bỏ biểu tượng, giữ nguyên ảnh nguồn và tỷ lệ; xem lại ảnh trình duyệt sau build và kiểm bốn kích thước màn hình.
- Khi nhân bố cục qua nhiều sản phẩm, so contact sheet của ảnh đầu trang, ứng dụng và bài viết từng sản phẩm; kiểm giá và ngữ cảnh báo giá riêng, không chỉ HTTP200 hoặc ảnh decode.

## 19/12 — ảnh chi tiết và hành động mobile phải giữ đúng ngữ cảnh (#65)
- QA64 phát hiện thanh Giá in dùng nhánh mặc định về trang chủ; hai ảnh ứng dụng không có hành động nhìn thấy và không cùng cách tương tác. Nhánh chín trang Tết mở form cùng trang; chọn mẫu A/B và xem lớn tách biệt. `tests/product-family-order.test.ts` kiểm whitelist route, mã/ảnh riêng A/B, reset quy cách; browser `verify-final.cjs` kiểm báo giá giữ mẫu, phóng ảnh không đổi mẫu, bấm báo giá chính reset SP. `client-nav.cjs` kiểm đổi trang không mang mẫu cũ.
- Ép chiều cao thumbnail từ artboard nhưng vẫn dùng tọa độ theo chiều rộng làm lộ chữ bên dưới ảnh; crop chi tiết chỉ khoảng128px không đủ phóng lớn. Dùng ảnh riêng đúng khung cho ứng dụng và ảnh cận cảnh nguồn1254px, nghiệm thu bằng ảnh trình duyệt.
- Adapter ảnh tạo `srcset` nhiều width cùng một URL dù `unoptimized`; kiểm thực tế thấy file1254px nhưng browser báo naturalWidth220px. Ảnh riêng dùng native img với kích thước thật. SSR test kiểm không có srcset sai cho macro; unit kiểm nguồn≥1000px, browser kiểm ảnh nhận1254px.
- Giữ nguyên thư mục build trong suốt lượt nghiệm thu trình duyệt: build lại có thể xóa bundle/CSS mà preview đang giữ manifest cũ. Sau thay đổi phải hoàn tất build, khởi động lại đúng preview rồi mới chạy nghiệm thu; không dựng lại trong lúc browser đang đọc build đó.

## 20/12 — demo trang chủ phải khóa thứ tự, mật độ và nhánh theme (#67)
- Phản hồi bố cục chưa tối ưu: bốn ô ảnh/thông tin lớn, bảng giá/quy trình và nhiều CTA kéo dài trang. Chỉ đổi màu/bo góc không đạt bố cục đã duyệt. Chia nội dung mới theo đúng thứ tự demo, giữ khối header/sidebar/ảnh bìa gốc và dùng một class gốc riêng cho trang chủ Tết.
- Khóa bằng `tests/home-approved-layout.test.ts`, SSR test mới và `.preview/home-approved-local/verify.cjs`: sáu mẫu3/2cột, đủ đường chi tiết, lọc không lẫn menu, báo giá/máy tính không dính mẫu cũ. `admin-theme.cjs` kiểm cấu hình FAQ/footer/giá vẫn tác động, Noel/everyday trở về nhánh cũ.
- Preview công cụ cũ có flex-basis104px: đặt height52px chưa làm ô thấp đi. Kiểm bounding box/computed style, bỏ basis cũ trong phạm vi công cụ mới rồi xem ảnh lại. Không áp dụng selector SVG chung vì sẽ bóp méo hình minh họa bên trong công cụ.
- `frozen-home.cjs` so geometry/logo/header/sidebar/nav và hash/viewBox ảnh bìa; chiều cao hero mobile là thay đổi bố cục đã duyệt, không lấy thay đổi đó làm lý do ghi đè ảnh nguồn. Đối chiếu ảnh desktop/mobile trực tiếp và giữ các nội dung đầy đủ trong native details thay vì xóa dữ liệu quản trị.
