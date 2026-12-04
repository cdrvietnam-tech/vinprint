# Kiểm bố cục theo khung demo, không chỉ đếm cột
- Issue/PR: cdrvietnam-tech/muse-aistudio#190 / VinPrint PR48.
- Triệu chứng: chủ phản hồi bản local chưa giống ảnh đã duyệt dù luồng xử lý và kiểm thử viewport đều đạt.
- Nguyên nhân gốc: chỉ kiểm tra cấu trúc 3 cột, số công cụ và không tràn ngang; so ảnh demo ghép desktop/mobile với local toàn viewport mà không chuẩn hóa khung, dùng ảnh thay thế khác reference.
- Sửa: khung desktop giới hạn1140px, tỷ lệ sidebar/workspace/đặt in theo phần desktop của ảnh duyệt; tăng độ rõ chữ, cân chiều cao, làm gọn mobile và tạo ảnh riêng theo reference. Không thay chức năng để làm đẹp ảnh nghiệm thu.
- Chặn bằng: scripts/verify-tools-approved-layout.cjs đo layout ở1160px theo đích222/585/276px, chiều cao584px trong sai số quy định, ba khối bằng chiều cao; kiểm mobile không phình trang và ảnh đúng chế độ lấp khung. Giữ kiểm thử xử lý thật và77 tổ hợp.
- Bằng chứng: docs/evidence/tools-demo-match/ gồm screenshot và ảnh so sánh cùng kích thước; chủ vẫn là người quyết định bản hình thức có đạt hay không. Bản v1 giữ nguyên ở tools-approved.
- Áp dụng chung: chuyển mockup AI/Figma thành UI thật; thông qua functional QA không đồng nghĩa visual QA hoặc owner approval. Luôn so ở cùng khung và kiểm cả imagery/typography/spacing.

- 04/12/2026, Issue191/PR49 bao lì xì: lỗi cùng nguyên nhân ở v1 khi functional QA đạt nhưng font/hero/card/form không bám demo. V2 bổ sung serif, gradient, hàng form gọn và thứ tự mobile; harness đo ở1160px và kiểm nút dưới ảnh. Bằng chứng đối chiếu ở `docs/evidence/lucky-envelope-match/`. Chặn cũ chỉ áp dụng trang công cụ nên không bao phủ trang mới; phải thêm phép đo cho từng mockup mới, không chỉ tái dùng kiểm overflow.
