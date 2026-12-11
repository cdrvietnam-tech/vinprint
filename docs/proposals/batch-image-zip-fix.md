# Sửa tải ZIP sau khi nén nhiều ảnh

Issue: https://github.com/cdrvietnam-tech/vinprint/issues/56. Base main: PR55, commit fda355b3d47f84307649f80eaa398e81f701c472. Chủ xác nhận lỗi trên vinprint.vn bằng Chrome.

## Bằng chứng và giới hạn chẩn đoán
Ảnh báo lỗi có7 đầu vào khoảng2–2,5MB; nén đã xong nhưng tạo ZIP thất bại. Phiên Chrome mới trong kiểm thử tải được7 ảnh nhỏ và7 PNG lớn (~4MB/ảnh), từ cả hai nút. Chưa có log hoặc profile lúc lỗi xảy ra nên chưa kết luận tác nhân duy nhất trên máy chủ website.

Hai tình huống đã tái hiện đúng thông báo trên mã online cũ: tệp JSZip tải muộn trả404 và FileReader đọc Blob bị lỗi. Đây là mô phỏng lỗi, không phải khẳng định mạng hoặc Chrome của khách đã xảy ra đúng tình huống đó.

Một lỗi đã xác nhận trực tiếp trên online: hai ảnh Mẫu trùng.png và Mẫu trùng.webp xuất thành JPG chỉ còn một entry trong ZIP. Tên sau chuẩn hóa giống nhau nên entry sau ghi đè entry trước.

## Thay đổi
- Tải JSZip cùng mã công cụ, không đợi khách bấm ZIP mới lấy tệp bổ sung. Không tự tải lại trang làm mất kết quả.
- Đọc Blob thành Uint8Array, tránh nhánh FileReader của JSZip. Giữ nguyên byte ảnh đã nén và chế độ ZIP STORE.
- Đặt tên đúng đuôi MIME, bỏ ký tự đường dẫn/điều khiển và thêm hậu tố (2), (3) khi trùng, kể cả khác chữ hoa/thường.
- Xóa lỗi cũ trước khi thử lại; chặn chạy đồng thời; nút Dừng hủy tạo ZIP và giữ ảnh kết quả. Giữ mức150MB, báo rõ cần chia nhỏ khi vượt mức. Gỡ anchor sau bấm và dọn URL ZIP sau60giây.
- Không đổi CSS, chất lượng nén, tỷ lệ ảnh, logo hoặc theme Tết. Không thay DNS/R2 hay gọi máy xử lý Muse.

## Nghiệm thu
Build, TypeScript, lint đạt;55 HTML/Facebook,135 unit,6 operator,4 approval-boundary; content audit31bài đạt.

Kiểm Chrome159: JPG85% ở1440px, WebP85% ở390px, PNG ở1440px; mỗi lượt7 ảnh1536×1024, gồm hai ảnh trùng tên gốc. Cả hai nút ZIP đều tải được. Giải ZIP kiểm CRC32, đủ7entry tên riêng, SHA256 khớp từng Blob kết quả và kích thước ảnh thật1536×1024. Tải từng ảnh cũng khớp byte. Chặn tệp JSZip/FileReader sau nén vẫn tải được; thử lại sau lỗi và hủy giữ đủ kết quả. Không tràn ngang, không lỗi JavaScript; theme Tết; không POST file hoặc gọi AI.

Bằng chứng: docs/evidence/batch-image-zip/. ZIP thử lớn giữ local trong .preview/batch-zip/qa/, không commit. Harness: scripts/verify-batch-result-zip.cjs; unit: tests/result-zip.test.ts.

## Duyệt và xuất bản
Local: http://127.0.0.1:4183/cong-cu-mien-phi?tool=compress. Chủ nên thử lại bộ ảnh cũ để xác nhận điều kiện máy khách. Chưa merge/deploy; cần duyệt exact head trước xuất bản. Merge main kích hoạt Cloudflare tự xuất bản. Hoàn tác qua PR revert mã, không reset cấu hình quản trị. Board thiếu read:project đã biết, chủ đã cho tiếp tục local; không tuyên bố Board Done.
