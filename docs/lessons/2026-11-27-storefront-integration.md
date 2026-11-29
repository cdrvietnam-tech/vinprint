# CSS giao diện mới và schema nội dung phải tương thích dữ liệu cũ
- Issue: https://github.com/cdrvietnam-tech/muse-aistudio/issues/143
- Triệu chứng: nav điện thoại chồng vị trí vì CSS .nav cũ; nút/link đổi màu do độ ưu tiên :is(button,a.vp-action). Thêm field bắt buộc vào schema còn có nguy cơ khiến nội dung R2 cũ bị trả {}.
- Nguyên nhân gốc: scope CSS chỉ chống ghi ra ngoài, không tự xóa thuộc tính nhận từ class toàn cục; :is dùng specificity nhánh mạnh nhất. Validator dùng toàn bộ schema mới cho nội dung đã lưu.
- Sửa: nav dùng vp-nav; nhóm button/link dùng :where để không tăng specificity; seasonal tetHome tách riêng và chỉ bổ sung mặc định field mới khi xác thực dữ liệu legacy.
- Chặn: tests/storefront.test.ts, tests/site-content-api.test.ts kiểm dữ liệu cũ qua worker; scripts/verify-storefront.cjs bấm menu mobile thật và lưu API local rồi kiểm giữ pricing.
- Kiểm chứng: bản lỗi menu từng bị link cuối chặn bấm; bản sửa thao tác thành công. Toàn bộ HTML/API và browser checks được ghi trong evidence.
- Áp dụng cho: chuyển demo độc lập vào ứng dụng có CSS và nội dung quản trị đang hoạt động.


## 29/11/2026 — regression trên main sau PR #38–39 (Issue178)
- Eyebrow trong H1 nhận line box headline; stylesheet chung tải sau còn ghi đè margin cùng specificity. Nút banner chạm hàng cam kết.
- Margin phải -16px của danh sách chất liệu vượt main padding 12px nên document tràn 4px. 1024px thiếu breakpoint topbar, tràn 112px.
- Sửa H1 bằng flex và margin scoped đủ specificity; bỏ margin âm; thu nhóm tiện ích ở breakpoint trung gian. Bảng giá đặt công cụ và tham khảo cạnh nhau trên desktop.
- Chặn bằng scripts/verify-home-layout.cjs: live trước sửa đỏ; artifact mới dùng cùng API nội dung online đạt 7 viewport; assert scrollWidth, khoảng cách nút/cam kết ≥8px, chiều cao bảng giá desktop, 4 tab, dữ liệu tính giá sang form và menu/contact mobile.
- Bằng chứng: docs/evidence/live-home-layout/{before,after}.json. Ảnh lazy phải scroll vào vùng và decode ảnh thực sự hiển thị; không chờ decode tab hidden.


## 29/11/2026 — nền hologram và chất liệu tính giá (Issue179)
- Nền đen quanh hologram do .vp-sample-feature .vp-sample-visual có màu riêng #1b2023, ảnh gốc đã có nền ngà. Bỏ nền riêng, thống nhất #fff5ed và assert computed background của toàn bộ thẻ mẫu trong browser verifier.
- Tính giá trước đây chỉ theo kích thước, không phân biệt vật liệu. Khi thêm lựa chọn không được lấy giá giấy nhân hệ số cho vật liệu khác. Chỉ giấy hiển thị giá; lựa chọn khác gửi báo giá theo file.
- Chặn bằng tests/round-label-materials.test.ts và scripts/verify-home-layout.cjs: giá khác vật liệu là null, không có số giá giấy trong ghi chú, chọn chất liệu đi đúng vào form, đổi lại giấy khôi phục giá. 105 unit và browser 7 viewport đạt.


## 29/11/2026 — danh mục và kho mẫu mobile (Issue181)
- Form sản phẩm cũ vẫn dùng luồng bắt buộc kích thước và mặc định 500, khác form chọn mẫu mới; trạng thái vật liệu không gắn rõ với dịch vụ. Dùng chung QuoteRequestDialog/QuoteRequestForm, truyền product/material/sample theo dữ liệu thẻ, để trống số lượng.
- Gallery một cột ảnh cao và hàng chip dài làm khách cuộn nhiều; breakpoint topbar của trang chủ chưa áp dụng cho GuideFrame nên 1024px tràn 62px. Đổi hai cột mobile, lọc select, dùng cùng breakpoint header.
- Chặn bằng scripts/verify-catalog-mobile.cjs: baseline online đỏ, local đạt 6 viewport, kiểm đúng vật liệu/mã ảnh mẫu, kích thước không bắt buộc, số lượng trống, khóa cuộn và đóng ở 390×430. tests/large-format.test.ts kiểm lookup lạ, tìm không dấu, quote context và ảnh; rendered-html giữ liên kết so sánh chất liệu (đã bắt được liên kết bị mất khi viết lại danh mục).
- Chụp dài cần decode ảnh lazy trước và ẩn lớp header/contact cố định trong bản chụp; không hiểu ảnh trắng do chưa tải là ảnh nguồn hỏng.


## 29/11/2026 — header cố định và lối vào công cụ (Issue182)
- Sticky trước đây chỉ nằm trong media query <=700px nên desktop mất menu khi cuộn. Khi thêm nút phải kiểm breakpoint theo số phần tử, vì selector nth-child có thể ẩn nhầm lối vào mới.
- Chặn bằng scripts/verify-header-tools.cjs: nút visible đúng một, hit-test không bị che, header top=0 sau scroll, scrollWidth đúng viewport; kiểm trên Storefront và StorefrontFrame ở 4 trang ×7 kích thước. Menu và dialog báo giá vẫn thao tác được. Baseline online đỏ, bản demo đạt28 trường hợp.


## 29/11/2026 — chuyển demo bảng giá/quy trình thành giao diện thật (Issue183)
- Thêm ảnh và vẫn giữ toàn bộ panel giá mở khiến khối vượt1000px, không đạt chuẩn850px desktop. Đặt chi tiết trong details mở khi chọn nhóm theo demo, giữ nguyên dữ liệu giá, điều kiện và href ảnh gốc; giảm khoảng cách thay vì nới chuẩn test.
- Chặn bằng verify-pricing-process.cjs và verify-home-layout.cjs: lưới2×2, timeline dọc/ngang, giữ nội dung quản trị, ảnhlazy tải được, mở đúng bảng gốc/CTA; đủ6vật liệu gửi đúng giá và context; cuối cùng desktop845/827px và7viewport không tràn ngang.
- Khi bỏ thumbnail phải đổi assertionalt sang href và tên truy cập liên kết; không gắn alt sai lên anchor để chiều test cũ, không bỏ kiểm giá/điều kiện của4bảng.


## 29/11/2026 — rà tổng thể và đồng hồ Tết (Issue184–185)
- Nút banner dùng chiều rộng/cỡ chữcqw nên ở1024px chỉ24pxcao; khi tăng min-height mà giữaspect-ratio tự động, browser đẩy cả banner rộng1358px. Dùng chiều rộng100% +aspect-ratio:auto +chiều cao hữu hạn, nútwidthauto/nowrap/min44; xem ảnh để bắt đường tiếp nền trước khi chốt số đo.
- Công cụ mobile kéo ngang11nút làm các mục ở xa khó tìm; đổi select có nhóm, giữ sidebar desktop và thêm đường đặtin ngay kết quả. verify-final-review.cjs baseline đỏ, sau đạt8viewport và tải fileWebPthật320×240; metadatafile là bằng chứng, naturalWidth có thể bịsrcset điều chỉnh mậtđộ.
- Đồng hồ thêm vào đẩy kho mẫu quá1000px tại360; thu gọn mô tả lợi ích lặp thay vì nới chuẩn. verify-tet-countdown.cjs kiểm cùng mốc#san-pham-tet với verifiergốc (không nhầm vịtrí lưới con), cuối955/927/917px. Một nhịp giờ cho lịch hạnin và đồnghồ, không dùng bộ đếm hạnin thay đếmTết; tests/tet-countdown.test.ts khóa00:00+07,giao thừa,hếtmùa,1mscuối.


## 29/11/2026 — hoàn tác cành mai lặp ở mọi khối (Issue186)
- Chủ không đạt nghiệm thu thị giác: cành mai nhô viền lặp ở9khối làm bố cục rối, không hợp tổng thể dù kiểm chức năng đạt. Đã hoàn tác riêng commit757e1cd, giữ bảng giá/quy trình/header/công cụ/đếm ngược trước đó.
- Không áp lại mẫu này nếu chưa có lựa chọn mới. Kiểm trước hoàn tất: app và public phải khớp tree5156d31, browser không tải mai-branch.webp và không có pseudo hoa ở các khối, vẫn có themeTết/đồnghồ/CTA.
- Bài học: đạt viewport/nút bấm không thay thế duyệt thị giác; khi nhân họa tiết lặp lại, cần xem toàn trang trong ngữ cảnh thay vì chỉ nhìn từng khối hoặc ảnh tham chiếu.
