# Công cụ xử lý file — hiệu chỉnh theo ảnh duyệt

Bản local trước bị chủ phản hồi “chưa giống demo”. PR48 vẫn chưa xuất bản. Bản này thay phần trình bày v1, giữ nguyên chức năng PR47 và theme Tết.

## Sai lệch đã sửa
- Bản v1 mới bám cấu trúc 3 cột, nhưng cột giữa bị kéo rộng theo viewport, menu nhỏ, chiều cao ba khối lệch nhau. Ảnh sản phẩm dùng lại khác mẫu; mobile có phần lặp và quá dài.
- Khung desktop nay giới hạn1140px. Ở viewport1160px: sidebar220px, workspace577px, cột đặt in269px; mục tiêu đọc từ ảnh duyệt là222/585/276px. Ba khối cùng cao khoảng587px, mục tiêu584px. Sai khác hình dạng nội dung ảnh/font vẫn được trình bày trong ảnh đối chiếu, không khẳng định giống từng pixel.
- Chỉnh cỡ chữ, độ dày chữ, khoảng cách nhóm menu, kích thước nút và cách hiển thị chất lượng85% đúng bố cục mẫu.
- Tạo riêng ảnh banner túi quà, ảnh tem cầm tay và cành đào nền trong suốt theo reference, thay ảnh tạm. Prompt/nguồn ở tools-demo-match-prompts.json; catalog quản trị ghi nhận ảnh mới ở nhóm công cụ.
- Mobile giữ cùng phân cấp mẫu, ảnh túi quà lấp đúng khung, CTA dạng viền và thanh Gọi/Zalo cố định. Bỏ phần ba bước/footer lặp trên mobile; thông tin hạn mức vẫn có trong mục mở rộng. PTS/CDR vẫn có vùng rộng hơn.

## Bằng chứng nghiệm thu
Xem docs/evidence/tools-demo-match/desktop-comparison.webp và mobile-comparison.webp: trái là demo duyệt, phải là chụp local, chuẩn hóa cùng bề rộng chứ không kéo méo ảnh. Ảnh v1 vẫn giữ ở docs/evidence/tools-approved/ để không xóa lịch sử nghiệm thu không đạt.

scripts/verify-tools-approved-layout.cjs bổ sung kiểm tra hình học từ mẫu: độ rộng ba cột, vị trí bắt đầu, chiều cao bằng nhau và chiều cao mobile. Chạy77 tổ hợp11công cụ×7độ rộng360/390/430/768/1024/1160/1440px; thử lại nénWebP giữ alpha, ZIP, tải đơn, JPG nền trắng/resize, HEIC và PDF2trang. Không chạy jobAI; quota/bảo trì trong harness giả lập. Health thực local vẫn online:false, không đổi cấu hình bridge/máy chủ.

Build, TypeScript, ESLint, HTML54/54, unit116/116, operator6/6 và approval-boundary4/4 phải đạt trước bàn giao. Bộ xử lý bên trong ToolWorkspace và module PTS/CDR/browser-image-tools không đổi; chỉ sửa JSX/CSS/ảnh. Giữ các kiểm thử luồng đặt in và nhãn truy cập.

## Phạm vi
Chỉ local http://127.0.0.1:4183/cong-cu-mien-phi , chưa merge/xuất bản. Cần tải lại tab đã mở để nhận bundle mới. Issue190 tiếp tục theo dõi bản sửa; PR48 cập nhật head mới, không dùng head v1 làm duyệt phiên bản mới. Không sửa theme preset, giá, API, khóa riêng hay Muse server/tunnel. Nếu sau này được duyệt xuất bản, main tự deploy; hoàn tác bằng revert PR.
