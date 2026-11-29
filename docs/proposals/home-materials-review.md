# Chất liệu tính giá và hình ảnh trang chủ Tết

Issue: https://github.com/cdrvietnam-tech/muse-aistudio/issues/179. Bổ sung vào PR #40 theo yêu cầu chủ dự án; không xuất bản trong bước này.

## Đã thay đổi

- Tính nhanh có 6 nhóm: giấy, nhựa chống nước, trong, vàng/bạc, hologram 7 màu và UV DTF. Chỉ giấy dùng giá combo đang công bố. Nhóm khác hiện lời mời nhận báo giá, không nhân hệ số hoặc kế thừa giá giấy. Kích thước, số lượng, nhóm vật liệu và ghi chú đi theo sang form dùng chung; hologram vẫn giữ tên cụ thể trong sản phẩm/ghi chú khi trường chất liệu tổng quát là decal ánh kim.
- Tiêu đề trang chủ đổi thành Những mẫu tem đang hot, giữ nhóm lọc và mẫu do quản trị chọn; không bịa số bán hay xếp hạng theo dữ liệu chưa có.
- Nền đen hologram là rule CSS riêng của thẻ nổi bật, không phải lỗi file. Các thẻ mẫu cùng nền kem #fff5ed; ảnh và dữ liệu quản trị được giữ.
- Ba tiêu đề sidebar đậm 800, màu đỏ trầm; nhãn Công cụ và tiện ích rõ nghĩa. Dùng cùng CSS cho trang chủ và các khung storefront.
- 4 ảnh phân biệt chất liệu giấy/nhựa/trong/ánh kim, tạo bằng builtin imagegen từ bìa Tết làm tham chiếu phong cách. Giữ rõ đặc tính từng loại, ảnh vuông object-fit contain nên không bóp/cắt sản phẩm. Nén 750px WebP, tổng 258152 byte. Ảnh chỉ dùng khi theme tet; theme khác có ảnh dự phòng cũ. Hình bìa không đổi. Nguồn và hướng tạo trong home-material-artwork.json.
- Tối ưu mobile: select chữ 16px hạn chế phóng to khi chạm; 4 nút kích thước cùng hàng ở 360px; nút báo giá ≥44px; không tràn ngang; ảnh lazy và đăng ký trong danh mục quản trị ảnh.

## Bằng chứng

scripts/verify-home-layout.cjs đạt 360/390/768/1024/1280/1440/1920px với API nội dung công khai online: 6 chất liệu gửi đúng form, chỉ giấy có giá tạm tính, đổi lại giấy khôi phục đúng giá; 4 tab bảng giá, menu/contact mobile, nền hologram và toàn bộ mẫu đồng nhất, sidebar 800, 4 ảnh vật liệu đúng theme. Không gửi liên hệ thử.

105 unit + 47 HTML/Facebook test, TypeScript, lint toàn app, build, content audit 31 bài và 6 operator test đạt. tests/round-label-materials.test.ts kiểm giá khác vật liệu không bị suy đoán và lưu đúng lựa chọn trong form.

Ảnh UI thực tế và kết quả: docs/evidence/home-materials. Preview: http://127.0.0.1:4183/. Không ghi R2, không đổi secrets hoặc restart Muse. Main tự deploy sau merge; cổng owner yêu cầu duyệt lại đúng head mới vì phạm vi PR đã bổ sung.
