# Cành mai vàng cho các khối trang chủ

Issue: https://github.com/cdrvietnam-tech/muse-aistudio/issues/186. Tham chiếu đúng cành mai phía trên ảnh demo exec-09ebda8f-a32c-4e8c-8a5d-c2b2977684d8.png mà chủ đã gửi.

Đã dùng builtin imagegen tách/tái tạo riêng cành hoa từ ảnh tham chiếu, nền trong suốt; nén WebP RGBA600×200,29.894byte tại /images/tet-2027/decor/mai-branch.webp. Không dùng cả ảnh demo làm nền website. Một file được dùng lại cho9khối chính (dịch vụ, lịchTết, chọnmẫu, bảnggiá, quytrình, côngcụ, đánhgiá, tưvấn, FAQ/liênhệ). Ảnh bìa đã có hoa nên giữ nguyên.

Hoa nằm nhẹ ở mép trên khối; co nhỏ trên mobile, không thêm hộp nền, không chiếm vùng bấm. CSS chỉ bật với themeTết và roottrangchủ, không ảnh hưởng Noel hoặc trang khác. Không sửa nội dung, giá, hạn in hay đồng hồ.

Build/TypeScript/ESLint đạt. scripts/verify-mai-decor.cjs đạt7viewport360–1920: đủ9khối có họa tiết, không tràn ngang, không cản form báo giá; kho mẫu mobile vẫn dưới1000px. Kiểm themeNoel không nhận họa tiết. Cơ chế asset có redirect thêm vinprint_asset=1; cả hai URL vẫn cùng một file, không coi redirect là hai ảnh riêng.

Ảnh nghiệm thu trong docs/evidence/mai-decor chụp cả vùng quanh viền để nhìn đầy đủ nhánh hoa (ảnh chụp riêng element sẽ cắt phần hoa nhô ra). Đã kiểm bằng hình ở390/1440px. Bổ sung vào PR43, chưa merge/xuất bản. Hoàn tác bằng revert; không ghi dữ liệu quản trị hoặc đổi theme.

Prompt builtin: Extract ONLY the golden yellow Vietnamese hoa mai blossom branch running across the top right of the supplied VinPrint UI demo. Preserve natural realistic petals, warm yellow/gold colors, delicate brown twigs and buds, shallow diagonal composition. Remove all page background, UI, text, pricing, hands and products. Output an isolated branch on genuinely transparent background, natural edges, no white rectangle, lettering or watermark. Wide horizontal asset with blossoms left/middle and twig extending upper right; full branch inside canvas with clear margin. Source output: exec-33d565c2-2c8f-4492-bfc0-7dc0fce99104.png. Final asset WebP resized for web, alpha preserved.
