# Giữ hành động và ngữ cảnh khi gửi mẫu trên mobile
- Issue/PR: Muse #175; phát hiện ở QA #174 sau VinPrint PR36.
- Triệu chứng: CTA Zalo dưới màn hình đầu, nút đóng mất khi cuộn; mở chat thuần có thể mất mã mẫu/thông số nếu khách chưa copy.
- Nguyên nhân gốc: dùng chung nội dung xem ảnh và nhập yêu cầu trong một vùng cuộn chứa cả nút đóng/hành động; liên kết Zalo và copy là hai thao tác độc lập.
- Trước sửa: tại390px nội dung1041px trong hộp824px, CTA Zalo ởy892 và nút đóng ởy-196 sau cuộn; bằng chứng QA174, không chỉ HTTP200.
- Chặn bằng: `scripts/verify-sample-ordering.cjs` kiểm nút đóng/gửi trong viewport ở360×800,390×844,390×430,1440×900; khóa cuộn nền; thao tác xem/dùng mẫu riêng. `tests/sample-chat.test.ts` kiểm copy trước điều hướng, thất bại đóng popup, popup chặn có fallback và chỉ nhận URL Zalo HTTPS.
- Đã nghiệm thu: 4test luồng chat và browser4viewport đạt; thử clipboard denied/popup blocked không mở chat hoặc gửi nội dung thật. Mô phỏng viewport thấp không thay thử bàn phím trên điện thoại vật lý.
- Áp dụng chung: hộp thoại có ảnh lớn và hành động cuối; chuyển yêu cầu qua app chat cần báo rõ khách vẫn phải dán và gửi.

- Harness phải chờ sự kiện đóng và cleanup React trả overflow về trạng thái cũ rồi mới đo; đo ngay sau click từng có false-negative hidden. Đã chờ điều kiện thực tế, không dùng sleep.
