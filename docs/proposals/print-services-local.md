# Bổ sung dịch vụ in văn phòng và bao bì — bản local

Issue: https://github.com/cdrvietnam-tech/vinprint/issues/51

## Phạm vi
Tám trang riêng dưới `/dich-vu-in/`: card-visit, catalog, voucher, bao-thu, folder, tui-giay, hop-giay, the-treo. Thẻ treo/tag sản phẩm dùng chung một trang. Không đổi URL các trang tem nhãn, lì xì hoặc in khổ lớn.

Mỗi trang có ảnh riêng, nội dung sử dụng, quy cách riêng, giấy/gia công tham khảo, form gửi yêu cầu, lưu ý đặt in, hướng dẫn file và hai FAQ. Không niêm yết giá hoặc cam kết thời gian chưa được xưởng xác nhận. Hộp giấy được mô tả rõ là hộp gấp; hộp cứng cần trao đổi riêng.

## Bố cục
Kế thừa khung StorefrontFrame và VisualHero đã có: desktop nội dung trái/ảnh phải, mobile ảnh trước rồi tới nội dung và hành động. Màu đỏ VinPrint, nền sáng và nét viền ấm theo theme Tết hiện tại. Ảnh sản phẩm tự nhiên, nền hoa mai và đèn lồng mờ; ép kim được ghi là gợi ý gia công, không dùng làm bằng chứng đơn hàng thật.

Danh mục có hai nhóm mới: Văn phòng & bán hàng (5) và Bao bì & thẻ treo (3), tổng23 sản phẩm/dịch vụ. Tìm kiếm nhận tên không dấu và tên gọi khác. Trang Ấn phẩm quảng cáo có liên kết tới đủ8 trang; thành phần danh mục cũ cũng được đồng bộ. Sitemap, canonical, metadata, Service/FAQ/Breadcrumb schema và llms.txt được nối đúng URL.

## Báo giá
Mặc định để xưởng tư vấn; khách có thể chọn giấy, gia công, số mặt, số lượng và nhập kích thước riêng. Những lựa chọn này đi vào hộp thoại xem lại trước khi gửi. Ngữ cảnh mới xóa mẫu tem/chất liệu/kích thước cũ, không tự gửi Zalo hoặc tạo đơn. Hai loại giấy chung bổ sung vào danh sách chất liệu: Giấy in ấn và Giấy bao bì; giấy chi tiết nằm trong ghi chú.

## Hình ảnh
8 ảnh WebP1200×800 tại `public/images/print-services-tet/`; bản240/480/768 được sinh khi build và không commit. Ảnh gốc có mục riêng trong quản trị hình ảnh; override quản trị vẫn được ưu tiên. Nguồn là công cụ imagegen tích hợp, prompt tại `print-services-images.md`.

## Nghiệm thu
- Build vinext, TypeScript và lint.
- 55 kiểm tra HTML/Facebook;128 unit;6 operator;4 approval boundary; content audit31 bài.
- `scripts/verify-print-services.cjs`:27 lượt theo360/390/1440px,8 trang riêng, canonical/schema/ảnh giải mã, tìm kiếm/nhóm, báo giá đúng và không gửi tin. Unknown route404.
- Đối chiếu logo/thanh bên/hero text và hình học ở390/1440px; hash logo/hero khớp bản PR50 online, themeTết.
- Bằng chứng: `docs/evidence/print-services/`.

## Duyệt và khôi phục
Chỉ preview local, chưa merge/deploy; không thay DNS hoặc dữ liệu quản trị production. Preview http://127.0.0.1:4183/san-pham. Merge main sẽ kích hoạt Cloudflare xuất bản; cần chủ duyệt đúng head. Khôi phục bằng revert commit của gói này qua PR theo cùng quy trình; không reset dữ liệu quản trị hay thay theme.
