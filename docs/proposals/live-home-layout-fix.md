# Sửa bố cục trang chủ online — 29/11/2026

- Issue: https://github.com/cdrvietnam-tech/muse-aistudio/issues/178
- Nguồn: main 940d87256aca1b45b572186d67bd36967041028a; Workers Builds 4ec23772-591d-4035-8b08-84b4505cc150 thành công.
- Tái hiện từ https://vinprint.vn/: 360/390px tràn 4px; 1024px tràn 112px; banner desktop có nút chồng hàng cam kết; bảng giá desktop cao 1050px.
- Nguyên nhân: margin âm của danh sách chất liệu vượt padding main, topbar thiếu breakpoint trung gian, line box H1 lớn khi chứa eyebrow và cascade ghi đè lề, công cụ giá xếp nối tiếp bảng tham khảo.
- Sửa: bỏ margin âm, thu nhóm tiện ích topbar ở 1001–1200px, H1 flex và lề có specificity rõ, hai cột công cụ/bảng giá trên desktop; trên mobile giữ toàn bộ giá/điều kiện ở chiều rộng đọc được, ảnh và tiêu đề ở cùng hàng.
- Không đổi giá, URL/SEO/schema, dữ liệu quản trị, hình banner, theme, thứ tự kho mẫu; không đưa ảnh quảng cáo/demo riêng vào PR này. Không ghi R2, không restart Muse.

## Nghiệm thu

`VINPRINT_PLAYWRIGHT_MODULE=... VINPRINT_LAYOUT_URL=http://127.0.0.1:4183/ VINPRINT_LIVE_CONTENT=1 node scripts/verify-home-layout.cjs`

Dùng đúng nội dung API công khai online để render bản sửa. Đạt 360/390/768/1024/1280/1440/1920px: document không tràn ngang; nút banner cách cam kết ít nhất 8px (1024px: 10.7px, 1440px: 18.2px); bảng giá desktop giảm còn 659–697px. Chuyển cả 4 bảng giá; chọn tem tròn 3cm × 2.000 tem đưa đúng 198.000đ và số lượng sang form; menu mobile mở/đóng; 3 nút liên hệ cuối màn hình vẫn hiện; không gửi liên hệ thử. Theme tet và không lỗi JS.

- Build artifact production đạt; TypeScript và lint toàn app đạt.
- 104 unit test + 47 HTML/Facebook + 6 operator + 4 review-gate đạt.
- Content audit 31 bài đạt; agent guard evolution-proposal đạt.
- Lần chạy unit tại worktree thiếu dist thất bại; đã chạy lại toàn bộ trên mirror có artifact: 104/104 đạt. Harness từng dùng selector form cũ, đã đổi theo quote-product của main mới nhất.
- Trước sửa harness thất bại tại assert tràn ngang; số đo before/after và ảnh ở thư mục này.

## Xuất bản và hoàn tác

Chưa merge/xuất bản. Main tự deploy sau merge; cần owner approval gắn exact head PR. Hoàn tác bằng revert commit sửa bố cục qua PR; không phải đổi dữ liệu/theme hay secrets.


## Bổ sung theo chủ duyệt giao việc sau bản sửa ban đầu

Chọn chất liệu tính giá, mẫu hot, nền hologram, typography sidebar và 4 ảnh vật liệu theme Tết được mô tả trong [home-materials-review.md](home-materials-review.md). Kiểm thử cuối 105 unit, 47 HTML; số đo/ảnh cập nhật ở docs/evidence/home-materials. Bảng giá desktop sau bổ sung chọn chất liệu: 765–782px (vẫn dưới ngưỡng hồi quy 850px). Duyệt cũ không áp dụng cho head mới.
