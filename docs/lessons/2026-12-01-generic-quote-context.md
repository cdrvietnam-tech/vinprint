# Báo giá chung không mang nhầm ngữ cảnh mẫu cũ
- Issue: cdrvietnam-tech/muse-aistudio#188; bản sản phẩm VinPrint.
- Triệu chứng: mở báo giá chung ở sản phẩm mới nhưng bản nháp giữ mã mẫu, ảnh và kích thước từ lựa chọn trước.
- Nguyên nhân gốc: mergeQuoteDraft chủ động giữ bản nháp; StorefrontFrame chỉ truyền tên/chất liệu mới, không truyền giá trị rỗng để bỏ ngữ cảnh cũ.
- Sửa: báo giá chung xóa sampleCode/sampleTitle/sampleImage/size/sizeUnknown/note, giữ số lượng và liên hệ; thao tác chọn mẫu truyền đè thông tin mới một cách rõ ràng. Không đổi chính sách mergeQuoteDraft toàn hệ thống.
- Chặn bằng: scripts/verify-product-visuals.cjs kiểm chọn mẫu rồi mở báo giá chung trên 10 loại tem, trang quảng cáo và khổ lớn. tests/product-visuals.test.ts khóa việc đổi dịch vụ không mang kích thước/mẫu cũ.
- Bằng chứng trước/sau: docs/evidence/product-visuals/generic-quote-regression.json; online PR45 giữ OLD/5 cm, local xóa đúng mẫu/kích thước và vẫn giữ 750. Chỉ dùng bản nháp giả, chặn analytics, không gửi tin.
- Áp dụng chung cho: UI dùng chung form có lưu sessionStorage; cần phân biệt giữ bản nháp với bắt đầu ngữ cảnh sản phẩm mới.

## Bổ sung04/12/2026 · Issue193
Audit phát hiện cùng lỗi ở caller trang chủ/calculator: kiểm trước chỉ bao phủ StorefrontFrame, trong khi Storefront có callback4tham số bỏ mất size và không xóa sample cũ. Form merge bản nháp đúng thiết kế, nên phải phân biệt bắt đầu yêu cầu mới và tiếp tục mẫu ở caller.
- Dùng newQuoteContext cho báo giá mới và hộp thoại chung; roundLabelQuote mang size/sample reset tường minh, callback truyền nguyên ngữ cảnh. Không đổi mergeQuoteDraft để tránh mất liên hệ hoặc ý định giữ mẫu.
- Red: tests/quote-context-regression.test.ts nhậnMT07 thay vìrỗng trước sửa. Green6unitliênquan, scripts/verify-quote-context.cjs ở390/1440 xác nhận bỏ mẫu cũ, tròn5cm, nhựa không cógiá giấy, giữ liênhệ, và mẫu chủ động vẫn đi theo.
- Bằng chứng docs/evidence/audit-fixes-local/quote-comparison.webp và quote-results.json. Báo giá chung ở vị trí khác dùng cùng chính sách; không chỉ vá textarea hay ẩn dòng mẫu trênUI.
