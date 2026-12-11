# Tải hàng loạt phải kiểm ZIP thật và đủ từng file
- Issue: VinPrint #56.
- Khách báo:7ảnh nénxong nhưngZIP báo lỗi trênChrome/vinprint.vn.
- Phân biệt bằng chứng:Chrome mới với7ảnh nhỏ và7ảnh lớn tự nhiên đều tảiđược;chưa cólog/profile/bộảnh gốc để xácđịnh tácnhân cụ thể trên máy khách. Chặn lazychunkJSZip404 hoặc gây lỗiFileReader sau khi nén đều tái hiện đúng thôngbáo;đây là mô phỏng lỗi,mỗi tìnhhuống đã chạy trêncodeonline cũ.
- Lỗi xác nhận trực tiếp khác trong cùngluồng:2ảnh khác nhau Mẫu trùng.png/.webp sau khi xuấtJPG cócùngtên,khi đưa vàoJSZip chỉ còn1entry. Không coi việc cósựkiện download hoặcHTTP200 là đủ.
- Nguyên nhân:JSZip chỉ tải khi bấmtảiZIP,đưaBlobtrực tiếp qua nhánhFileReader,vàdùngtên làmkhóa mà không chốngtrùng. Catchchung checác trườnghợp vàthôngbáocũ khôngxóa khi thửlại.
- Sửa:importJSZip cùngmã côngcụ,đọcBlob.arrayBuffer→Uint8Array,tránhFileReader;tênan toàn vàhậu tố trùng;giữngưỡng150MB,báoriêng;chặn chạyđúp,hủyZIP được,giữ kếtquả khi lỗi,dọndownloadURL sau60giây.
- Chặn bằng:tests/result-zip.test.ts kiểmđủ7payload/CRC,têntrùng,sanitization,giớihạntrướckhiđọcbuffer vàabort;scripts/verify-batch-result-zip.cjs kiểmChromeJPG/WebP/PNG,2nútZIP,7ảnh1536×1024,lỗi giảlập,thửlại/hủy,tảiriêng;giảiZIP kiểmCRC32,SHA256 vàkíchthướcảnh thật.
- Lưu ý harness:CSP chặnfetch(blob:) nên giữ thamchiếuBlob quaURL.createObjectURL trongtest đểđối chiếu màkhông nớiCSP. naturalWidthDOM cóthểđiều chỉnhdensity;kiểm kíchthướcpixel trongfilegiảiZIPbằngdecoder thayvì dựavàoDOM.
- Áp dụng chung:batchdownload,PDFnhiềutrang,HEIC,album;không kếtluận đúngchỉtừUIxong/downloadstart. Không ghiđèảnh khiđổiđuôi hoặcchuẩnhóatên.
