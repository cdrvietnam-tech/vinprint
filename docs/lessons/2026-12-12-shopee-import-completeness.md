# Kiểm độ phủ trước khi báo đã lấy danh mục Shopee
- Issue: https://github.com/cdrvietnam-tech/vinprint/issues/58
- Triệu chứng: báo 226 sản phẩm và đã có ảnh trước khi kiểm dữ liệu chi tiết; thực tế 211 mã riêng biệt và 6 ảnh.
- Nguyên nhân gốc: cộng số dòng phân trang thay vì số ID duy nhất và coi structuredContent tồn tại là thành công dù chứa error RATE_LIMITED.
- Chặn bằng: `scripts/shopee/test_prepare_import.py` kiểm lỗi trong payload, lọc trùng và giữ unknown stock; `prepare_import.py` luôn xuất completeness=false khi chưa có bản xuất authoritative.
- Bằng chứng: 4 kiểm tra đạt ngày 12/12/2026; snapshot 226 dòng, 211 mã, 15 dòng trùng, 6 URL ảnh.
- Áp dụng chung: nhập danh mục API có phân trang động, nguồn bên thứ ba và rate limit. Phải kiểm từng payload và dừng bổ sung khi nguồn bị giới hạn; không báo đủ danh mục từ số đếm trang.
