# Kiểm bàn phím và quyền build local
- Issue/PR: VinPrint PR #33; GitHub chưa cập nhật do token invalid.
- Triệu chứng: liên kết bỏ qua điều hướng ở công cụ không chuyển focus; build thử bằng tài khoản khác lỗi EPERM.
- Nguyên nhân: main công cụ thiếu tabIndex=-1; Lenis chặn sự kiện neo gồm skip-link. Artifact do CodexSandboxOffline sở hữu, tài khoản Admin không có quyền delete file đó ở token hiện hành.
- Sửa: main nhận focus, Lenis bỏ qua skip-link; build chạy bằng tài khoản sở hữu artifact. Không giữ các thử nghiệm sửa plugin/xóa thư mục vì không phải nguyên nhân gốc.
- Chặn bằng: scripts/verify-keyboard-labels.cjs kiểm8nhómtrang ở390px, tên trường nhập, skiplink Enter và chế độ chuyển động thường/giảm. Đã thấy fail trước, pass sau. Build đúng tài khoản đã pass sau EPERM.
- Áp dụng chung: không coi cuộn tới nội dung là đã chuyển focus; không chuyển tài khoản cho build dùng chung artifact khi chưa kiểm ACL.

- Issue173: test thumbnail bảng giá import dist của checkout E cũ trả307, trong khi preview dùng artifact ở build mirror. Build mới và chạy test trong cùng mirror đạt90/90, HTML45/45. Khi dùng build mirror, luôn đồng bộ nguồn và chạy test đọc dist ngay tại mirror đó; log `.preview-sample-unit.log` và `.preview-sample-html.log` xác định đúng artifact.

- 12/12/2026, Issue #58: bộ unit có API tests đọc `dist/server/index.js` và `__vite_rsc_assets_manifest.js`. Không chạy ở source checkout thiếu dist hoặc chạy song song với build đang thay artifact: phải đợi build exit0 rồi chạy unit/HTML trong chính build mirror. Giữ log lần sai môi trường để không báo nhầm lỗi chức năng hoặc test pass.
