# Phương án www — chuẩn bị local, chưa áp dụng DNS

## Hiện trạng
Audit04/12/2026: www.vinprint.vn NXDOMAIN (NodeENOTFOUND và CloudflareDNS-over-HTTPS Status3). Non-www HTTP308 sangHTTPS hoạt động. Không thay apexDNS, không thay liên kết/canonical của các trang đang online.

## Phần đã chuẩn bị trong code
Worker nhận hostname đúng `www.vinprint.vn` sẽ trả308 tới `https://vinprint.vn` và giữ nguyên pathname/query. Không áp vào localhost,127.0.0.1,preview hoặc hostname khác. Không dùng tham số query làm hostname nên không mở redirect ra ngoài. Kiểm bằng `tests/www-canonical.test.ts` trên Worker build; đây không chứng minh www đã truy cập được qua DNS.

## Thao tác hạ tầng đề xuất sau khi chủ duyệt riêng
1. Ghi lại Domains/Routes và DNS hiện tại của Workervinprint, xác nhận zonevinprint.vn đúng tài khoản chủ. Nếuwww có record mới từ người khác thì dừng, không ghi đè.
2. Sau khi phiên bản code đã duyệt được xuất bản, thêm Custom Domain `www.vinprint.vn` vào Worker `vinprint` hiện có. Giữ domain/routingapex hiện tại. Cloudflare quản lý DNS và cấp certificate cho Custom Domain; không tự đoán địa chỉ origin/IP.
3. Chờ domain/certificate active, kiểmDNS và HTTP/HTTPS www của `/`, `/in-bao-li-xi?mau=LX-01`, `/san-pham/tem-giay`, cả đường dẫn UTF-8/queryencoded: một308 về đúng HTTPSnon-www, trang đích200, không vònglặp. Kiểm nguyênlogo/sidebar/bìa/themeTet sau đó.
4. Biên nhận ghi domainbinding mới, thời gian và các phép kiểm. Nếu lỗi chỉ đề xuất gỡ CustomDomain vừa thêm theo snapshot được duyệt; không sửa/xóaapex hoặc certificate dùng chung. Không rollback tự động ngoài quyền đã duyệt.

Nguồn: [Cloudflare Workers Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/), kiểm04/12/2026. Tài liệu xác nhận Custom Domains gắn hostname/subdomain vàoWorker và Cloudflare tạoDNS/certificate; hostname cóCNAME sẵn không thể thêm nguyên trạng. Phải kiểm hiện trạng ngay trước khi thao tác.

**Chưa thực hiện:** thêmdomain/DNS/certificate/routing, merge hoặc deploy. Không có token hoặc secret trong đề xuất này.
