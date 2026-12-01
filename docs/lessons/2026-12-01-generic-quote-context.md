# Báo giá chung không mang nhầm ngữ cảnh mẫu cũ
- Issue: cdrvietnam-tech/muse-aistudio#188; bản sản phẩm VinPrint.
- Triệu chứng: mở báo giá chung ở sản phẩm mới nhưng bản nháp giữ mã mẫu, ảnh và kích thước từ lựa chọn trước.
- Nguyên nhân gốc: mergeQuoteDraft chủ động giữ bản nháp; StorefrontFrame chỉ truyền tên/chất liệu mới, không truyền giá trị rỗng để bỏ ngữ cảnh cũ.
- Sửa: báo giá chung xóa sampleCode/sampleTitle/sampleImage/size/sizeUnknown/note, giữ số lượng và liên hệ; thao tác chọn mẫu truyền đè thông tin mới một cách rõ ràng. Không đổi chính sách mergeQuoteDraft toàn hệ thống.
- Chặn bằng: scripts/verify-product-visuals.cjs kiểm chọn mẫu rồi mở báo giá chung trên 10 loại tem, trang quảng cáo và khổ lớn. tests/product-visuals.test.ts khóa việc đổi dịch vụ không mang kích thước/mẫu cũ.
- Bằng chứng trước/sau: docs/evidence/product-visuals/generic-quote-regression.json; online PR45 giữ OLD/5 cm, local xóa đúng mẫu/kích thước và vẫn giữ 750. Chỉ dùng bản nháp giả, chặn analytics, không gửi tin.
- Áp dụng chung cho: UI dùng chung form có lưu sessionStorage; cần phân biệt giữ bản nháp với bắt đầu ngữ cảnh sản phẩm mới.
