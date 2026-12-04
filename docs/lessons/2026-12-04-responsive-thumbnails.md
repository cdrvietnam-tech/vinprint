# Thumbnail phải có pixel/bytes nhỏ thật và theo ảnh admin
- Issue193; nguồn audit QA192.
- Triệu chứng: ôblog100px nhận ảnh800px; catalog/kho mẫu dùng srcset nhiều width nhưng cùng ảnh gốc, lượt tải đầu nặng.
- Nguyên nhân: ảnh unoptimized hoặc fallback image optimizer trả nguyên bản; sizes/srcset khai báo không tự tạo dữ liệu ảnh nhỏ.
- Sửa: sinh variant240/480/768 bằng sharp ở build, manifest ghi đúng kích thước thực; component dùngsrcset URL khác nhau. Không thêmsharp vào runtimeWorker; ảnh gốc/zoom/SEO không đổi. Worker map derivative về slotgốc khi có ảnhadminoverride, trảno-store. Không đưa derivative vào catalog quản trị.
- Chặn bằng tests/responsive-thumbnail-paths.test.ts, tests/responsive-thumbnails.test.ts (trước307, sau200 và đúngbytes ảnhadmin), scripts/verify-thumbnail-performance.cjs. Sau sửa ảnh nội dung tải đầu ở390px giảm1.13MB→67KB(catalog),1.17MB→79KB(blog),974KB→86KB(kho mẫu) trong lượt đo; không coi là tổngbytes trang/CWV.
- Bằng chứng docs/evidence/audit-fixes-local/image-performance.json, brand-invariants.json. Logo/bìa cóSHA256 giống bảnonline, previewseed từ cấu hình public để không lẫn dữ liệu default với hiện trạng chủ đang dùng.
