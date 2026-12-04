# Hiệu chỉnh bao lì xì theo demo sau phản hồi chủ

Issue191 / PR49. Bản v1 cf513ad chủ phản hồi chưa giống demo. Bản này chỉ local, chưa được phép merge hoặc xuất bản. Base/main vẫn PR48 ec57378.

## Sai lệch và hiệu chỉnh
V1 có cấu trúc đúng nhưng không bám ngôn ngữ thiết kế: chữ sans thay serif, ảnh bìa tách khối, thẻ có mô tả làm cao thêm, giấy/gia công và nội dung tư vấn cùng mở khiến form kéo dài; mobile đặt nút trước ảnh. Functional QA v1 không chứng minh visual QA.

V2 dùng Times New Roman có dấu tiếng Việt đầy đủ cho tiêu đề/lời dẫn; giữ font shell cho thông tin và nút. Nền kem liền, ảnh bìa hòa bằng mask gradient; cành đào nhỏ ở góc hero. Rút thẻ mẫu, form desktop thành các hàng nhãn/ô nằm ngang; giấy và gia công vẫn dùng được trong details. Nội dung tư vấn giấy chuyển xuống details sau phần đặt in. Mobile theo đúng thứ tự chữ → ảnh → nút; bỏ ảnh macro ở khu vực form mobile như reference. Logo, CSS/thành phần sidebar không đổi so với v1.

Đo ở1160px: hero893×315px; card287×255px; form456×261px. Phần nội dung reference rộng883px, hero khoảng310px, card245px; form reference ngắn hơn vì không có hướng dẫn gửi file thủ công và lựa chọn bổ sung. Không khẳng định giống từng pixel. Ảnh sản phẩm dùng bộ ảnh riêng v1, không lấy UI raster thay trang thật.

## Nghiệm thu
Build/TypeScript/lint đạt; HTML51/51. Hai test dữ liệu bao lì xì và unit118 đã đạt v1; logic envelopeQuote/quote-request không đổi trong v2. Playwright chạy lại7 bề rộng360/390/430/768/1024/1160/1440px: HTTP200, đúng canonical/H1/themeTet, ảnh tải đủ, không overflow/pageerror. Giữ kiểm sao chép/quy cách/xóa mẫu/file sai/số lượng0, không có POST thật. Logo DOM/sidebar223px đối chiếu online không đổi.

Harness `scripts/verify-lucky-envelope.cjs` thêm số đo hero/card/form, font serif và nút nằm dưới ảnh mobile. Lỗi kiểm tablet đầu v2: aspect-ratio kèm min-height tạo min-content width870px; đã đặt width100%/min-width0 và bỏ aspect-ratio ở tablet, nghiệm thu lại đạt.

## Bằng chứng
`docs/evidence/lucky-envelope-match/`: desktop/mobile, quote-mobile, results.json và ảnh đối chiếu cùng bề rộng. Giữ nguyên bằng chứng v1 ở lucky-envelope/. Ảnh đối chiếu chỉ so khối nội dung vì chủ yêu cầu giữ logo/thanh bên thật, không dùng chrome AI. Desktop so hero đến quy trình; mobile so breadcrumb đến form. Resize đồng tỷ lệ, không kéo méo. Riêng ảnh đối chiếu mobile ẩn thanh liên hệ cố định để không che giữa screenshot fullpage; mobile-viewport.webp giữ nguyên thanh đó như trình duyệt thực tế.

Local http://127.0.0.1:4183/in-bao-li-xi ; tải lại Ctrl+F5 để thấy revision demo-match-2. Preview giữ mở để chủ xem. Chưa merge/publish, chưa có owner approval bản hiệu chỉnh.
