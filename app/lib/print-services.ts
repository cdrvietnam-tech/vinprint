import type {QuoteDraft} from "./quote-request";
import {MATERIAL_ADVICE} from "./quote-request";

export type PrintService = {
  slug: string; name: string; shortName: string; group: "office" | "packaging";
  aliases: string; description: string; uses: string[]; sizes: string[]; papers: string[]; finishes: string[];
  checks: {label: string; text: string}[]; fileGuide: string; faqs: {q: string; a: string}[];
};
export const PRINT_SERVICES: PrintService[] = [
  {
    slug: "card-visit", name: "In card visit", shortName: "Card visit", group: "office",
    aliases: "danh thiep name card business card cardvisit", description: "Danh thiếp cho cá nhân, cửa hàng và doanh nghiệp. Chọn khổ thẻ, số mặt, giấy và gia công để thông tin liên hệ rõ, dễ đọc khi trao tay.",
    uses: ["Gặp gỡ khách hàng", "Thông tin liên hệ", "Đồng bộ thương hiệu"],
    sizes: ["9 × 5,4 cm", "9 × 5 cm"], papers: ["Giấy couche", "Giấy mỹ thuật"], finishes: ["Cán mờ", "Cán bóng", "Bo góc", "Tham khảo ép kim"],
    checks: [{label:"Nội dung từng người",text:"Gửi họ tên, chức danh, số điện thoại, địa chỉ và số thẻ của từng nhân sự. Không chỉ ghi tổng số thẻ."},{label:"Một hoặc hai mặt",text:"Chốt vị trí logo và thông tin ở từng mặt. Nếu có mã QR, gửi đường dẫn và quét thử trên bản xem trước."},{label:"Giấy và bề mặt",text:"Chọn giấy, cán màng hoặc bo góc theo cách sử dụng. Mẫu có ép kim cần kiểm tra riêng file và phần gia công."}],
    fileGuide: "Gửi PDF hai trang tương ứng hai mặt hoặc file thiết kế kèm ảnh xem trước. Chữ nhỏ, nét mảnh và mã QR cần kiểm tra ở kích thước thật. Đánh dấu đúng mặt trước, mặt sau; không tự lật ngược mặt sau trong file.",
    faqs: [{q:"Nhiều nhân viên có dùng chung một mẫu được không?",a:"Có thể chuẩn bị một bố cục chung và danh sách thông tin riêng. Ghi rõ số thẻ cho từng người để xưởng kiểm tra, báo giá theo số mẫu và số lượng."},{q:"Khổ danh thiếp nào phù hợp?",a:"9 × 5,4 cm và 9 × 5 cm là các gợi ý để trao đổi. Nếu cần vừa ví hoặc khay đựng có sẵn, gửi kích thước lọt lòng trước khi chốt khổ thẻ."}]
  },
  {
    slug:"catalog", name:"In catalog", shortName:"Catalog", group:"office", aliases:"catalogue catalogue sach gioi thieu san pham profile ho so nang luc",
    description:"Cuốn giới thiệu sản phẩm, dịch vụ hoặc doanh nghiệp. Chốt số trang, khổ cuốn và cách đóng cuốn trước khi dàn nội dung để dễ xem và dễ cập nhật.",
    uses:["Giới thiệu sản phẩm","Hồ sơ doanh nghiệp","Gửi đại lý"], sizes:["A4 · 21 × 29,7 cm","A5 · 14,8 × 21 cm"], papers:["Bìa và ruột couche","Bìa couche, ruột giấy không tráng"], finishes:["Đóng kim giữa","Tham khảo đóng keo gáy","Cán mờ bìa"],
    checks:[{label:"Số trang và khổ cuốn",text:"Ghi tổng số trang, có tính bìa hay chưa, khổ thành phẩm và chiều mở cuốn. Cách đóng cuốn cần được kiểm tra theo số trang."},{label:"Bìa và ruột riêng",text:"Nêu giấy bìa và giấy ruột nếu đã chọn, số mặt in, nhu cầu cán bìa. Không dùng một định lượng chung khi bìa và ruột khác nhau."},{label:"Bố cục và thứ tự",text:"Chốt danh sách sản phẩm, mã hàng, ảnh và mục lục; gửi bản xem trước có số trang để đối chiếu thứ tự."}],
    fileGuide:"Xuất PDF theo thứ tự đọc, mỗi trang riêng. Gửi kèm bản xem trước cả cuốn; không tự ghép tay trang in nếu xưởng chưa yêu cầu. Chừa vùng gần gáy theo phương án đóng cuốn đã xác nhận.",
    faqs:[{q:"Catalog khác brochure thế nào?",a:"Catalog thường gồm nhiều trang đóng thành cuốn để trình bày danh mục. Brochure thường là tờ gấp giới thiệu ngắn. Chọn theo lượng nội dung, cách phát và nhu cầu cập nhật."},{q:"Chưa chốt số trang có báo giá được không?",a:"Gửi nội dung và số trang dự kiến để trao đổi phương án. Giá cuối cần xác nhận số trang, khổ cuốn, giấy bìa/ruột, số cuốn và cách đóng cuốn."}]
  },
  {
    slug:"voucher",name:"In voucher",shortName:"Voucher",group:"office",aliases:"phieu qua tang coupon phieu giam gia gift voucher",
    description:"Phiếu quà tặng, ưu đãi hoặc sử dụng dịch vụ. Trình bày rõ quyền lợi, điều kiện và thời hạn để nhân viên và khách hàng dùng đúng chương trình.",
    uses:["Quà tặng khách hàng","Chương trình ưu đãi","Phiếu sử dụng dịch vụ"],sizes:["15 × 7 cm","18 × 8 cm"],papers:["Giấy couche","Giấy không tráng để viết"],finishes:["Cán mờ","Không cán để viết/đóng dấu","Tham khảo cấn xé hoặc đánh số"],
    checks:[{label:"Quyền lợi và điều kiện",text:"Chốt nội dung ưu đãi, ngày áp dụng, phạm vi sử dụng và điều kiện đổi. Xưởng không tự đặt giá trị hoặc chính sách chương trình."},{label:"Mã và phần lưu",text:"Nêu rõ mã chung hay mã khác nhau, có cần đánh số hoặc cuống lưu không. Gửi danh sách mã và số bản của từng mẫu."},{label:"Vùng ghi tay",text:"Đánh dấu ô cần viết, ký hoặc đóng dấu để chọn giấy và cách cán phù hợp; tránh cán bóng toàn bộ vùng cần ghi."}],
    fileGuide:"Gửi hai mặt theo cùng một chiều đọc, kèm nội dung đã được cửa hàng duyệt. Nếu có mã riêng, gửi bảng mã và quy tắc sắp xếp; kiểm tra mã trùng và thời hạn trước khi sản xuất.",
    faqs:[{q:"Voucher có đánh số riêng được không?",a:"Gửi số lượng, định dạng mã và dữ liệu nếu đã có để xưởng kiểm tra khả năng thực hiện, cách kiểm soát và chi phí trước khi nhận."},{q:"Nên cán màng hay để giấy viết được?",a:"Tùy cách sử dụng: phiếu cần ký, ghi ngày hoặc đóng dấu phải chừa vùng phù hợp. Xưởng sẽ trao đổi vị trí này trước khi chốt giấy và gia công."}]
  },
  {
    slug:"bao-thu",name:"In bao thư",shortName:"Bao thư",group:"office",aliases:"phong bi phong thu envelope a4 a5",
    description:"Bao thư mang thông tin doanh nghiệp để gửi thư, chứng từ và tài liệu. Chọn theo kích thước giấy bên trong, cách gấp và phần nắp dán.",
    uses:["Gửi tài liệu","Chứng từ giao dịch","Thư mời"],sizes:["12 × 22 cm","16 × 23 cm","25 × 35 cm"],papers:["Giấy không tráng","Giấy kraft"],finishes:["Nắp dán theo mẫu duyệt","Tham khảo cửa sổ","Không gia công thêm"],
    checks:[{label:"Tài liệu bên trong",text:"Gửi khổ giấy, số tờ và cách gấp dự kiến. Kích thước bao thư cần có khoảng dư để đưa giấy vào, không lấy bằng đúng khổ tài liệu."},{label:"Mặt trước và nắp",text:"Chốt vị trí người gửi, người nhận và logo; xác nhận mặt in, hướng nắp và phần cần dán."},{label:"Giấy và kết cấu",text:"Gửi mẫu bao đang dùng nếu cần làm lại. Cửa sổ, lớp lót hoặc cấu tạo đặc biệt cần được xưởng kiểm tra riêng."}],
    fileGuide:"Gửi bố cục mặt ngoài kèm ảnh mẫu và kích thước thành phẩm. Nếu đã có khuôn bế, gửi riêng đường khuôn; không đặt chữ sát nếp gấp hoặc mép dán. Chốt vị trí nắp trước khi dàn trang.",
    faqs:[{q:"Bao thư đựng A4 chọn khổ nào?",a:"Nếu để nguyên tờ A4, cần bao lớn hơn 21 × 29,7 cm và phù hợp độ dày tài liệu. Nếu gấp giấy, chọn theo khổ sau gấp; gửi mẫu để kiểm tra khoảng dư."},{q:"Có thể in lại theo bao thư cũ không?",a:"Gửi ảnh cả hai mặt, khổ thành phẩm và mẫu thật nếu có. Xưởng đối chiếu giấy, màu, vị trí in và cấu tạo nắp trước khi báo giá."}]
  },
  {
    slug:"folder",name:"In folder",shortName:"Folder",group:"office",aliases:"bia kep ho so kep tai lieu presentation folder",
    description:"Bìa kẹp tài liệu có tai cài để gom hồ sơ và ấn phẩm cùng thương hiệu. Kiểm tra sức chứa, kiểu tai và vị trí cài danh thiếp trước khi chọn khuôn.",
    uses:["Bộ hồ sơ bán hàng","Hội nghị","Tài liệu doanh nghiệp"],sizes:["Đựng A4 · chốt theo khuôn","Theo mẫu folder có sẵn"],papers:["Giấy couche định lượng cao","Giấy mỹ thuật"],finishes:["Cán mờ, bế và dán tai","Cán bóng, bế và dán tai","Tham khảo ép kim"],
    checks:[{label:"Khổ và sức chứa",text:"Ghi khổ giấy cần đựng, số tờ hoặc độ dày của bộ hồ sơ; nêu có cần gáy để chứa nhiều giấy không."},{label:"Tai và khe cài",text:"Chọn một hoặc hai tai, vị trí cài card visit. Cần duyệt đường bế, nếp gấp và vùng dán trước khi đặt nội dung."},{label:"Mặt trong và ngoài",text:"Nêu số mặt in và phần cần cán, ép kim nếu có. Không đặt thông tin quan trọng vào vùng tai che hoặc vùng dán."}],
    fileGuide:"Dàn thiết kế theo khuôn đã được xưởng xác nhận. Để đường bế, nếp gấp và phần in ở lớp riêng; gửi PDF xem trước khi gấp để kiểm tra mặt trong, mặt ngoài và chiều tai.",
    faqs:[{q:"Folder có đựng được nhiều tài liệu không?",a:"Sức chứa phụ thuộc khổ, độ rộng gáy, cấu tạo tai và giấy. Gửi một bộ tài liệu mẫu hoặc độ dày dự kiến để xưởng chọn cấu tạo phù hợp."},{q:"Có cần gửi khuôn bế trước khi thiết kế?",a:"Nên xác nhận khuôn trước. File chỉ có hình bìa chưa đủ để kiểm tra vị trí tai, khe cài danh thiếp, nếp gấp và mép dán."}]
  },
  {
    slug:"tui-giay",name:"In túi giấy",shortName:"Túi giấy",group:"packaging",aliases:"tui qua tang paper bag shopping bag tui kraft quai tui",
    description:"Túi giấy cho cửa hàng và quà tặng. Chọn theo kích thước, khối lượng sản phẩm và cách xách để túi vừa đồ, đúng nhận diện và thuận tiện sử dụng.",
    uses:["Túi cửa hàng","Quà tặng Tết","Bộ quà doanh nghiệp"],sizes:["Theo sản phẩm · ngang × hông × cao","Theo túi mẫu có sẵn"],papers:["Giấy kraft","Giấy couche","Giấy mỹ thuật"],finishes:["Quai giấy","Tham khảo quai dây","Tham khảo cán màng"],
    checks:[{label:"Ba chiều và tải đựng",text:"Ghi ngang × hông × cao, khối lượng đồ bên trong và số sản phẩm mỗi túi. Gửi ảnh hoặc mẫu thật để kiểm tra độ vừa."},{label:"Giấy và quai",text:"Nêu loại giấy, quai giấy hay quai dây, nhu cầu lót đáy và cán màng. Xác nhận kết cấu theo cách sử dụng thực tế."},{label:"Vùng in và nếp gấp",text:"Chốt vị trí logo ở hai mặt, màu hông và yêu cầu gia công. Đối chiếu vùng gấp, đáy và miệng trước khi duyệt."}],
    fileGuide:"Gửi logo vector hoặc PDF, ảnh tham khảo và kích thước sản phẩm cần đựng. Chốt khuôn triển khai trước khi dàn phần hông, đáy và mặt trước/sau; kiểm tra ảnh xem trước của túi khi dựng.",
    faqs:[{q:"Báo kích thước túi giấy thế nào?",a:"Ghi rõ ngang × hông × cao và đơn vị cm, kèm ảnh đánh dấu từng chiều. Nếu cần vừa một hộp, gửi cả kích thước hộp và khoảng dư mong muốn."},{q:"Túi giấy có chịu được sản phẩm nặng không?",a:"Cần kiểm tra theo tải thực, giấy, quai, đáy và kết cấu túi. Không thể kết luận chỉ từ định lượng giấy; gửi khối lượng và mẫu sản phẩm để xưởng tư vấn."}]
  },
  {
    slug:"hop-giay",name:"In hộp giấy",shortName:"Hộp giấy",group:"packaging",aliases:"hop bao bi carton gap paper box folding carton hop san pham",
    description:"Hộp giấy gấp cho sản phẩm và bộ quà. Chốt kích thước lọt lòng, kiểu đóng mở và khuôn bế để bảo vệ sản phẩm, trình bày thông tin và lắp hộp thuận tiện.",
    uses:["Bao bì sản phẩm","Hộp quà nhỏ","Bộ nhận diện bán hàng"],sizes:["Theo sản phẩm · dài × rộng × cao","Theo khuôn hộp đã duyệt"],papers:["Giấy ivory","Giấy duplex","Giấy kraft"],finishes:["Bế, gấp và dán hộp","Tham khảo cán màng","Tham khảo ép kim"],
    checks:[{label:"Lọt lòng và sản phẩm",text:"Ghi dài × rộng × cao, phân biệt kích thước lọt lòng và phủ bì. Gửi sản phẩm hoặc ảnh có thước để kiểm tra độ vừa."},{label:"Kiểu hộp và khuôn",text:"Nêu kiểu nắp, đáy, khóa và phần giữ sản phẩm. Hộp cứng, nam châm hoặc kết cấu đặc biệt cần xác nhận riêng, không mặc định thuộc mẫu hộp gấp."},{label:"Nội dung từng mặt",text:"Chốt mặt chính, mặt thông tin và phần mã vạch nếu có. Giữ chữ, mã và chi tiết quan trọng ngoài vùng gấp, dán và cắt."}],
    fileGuide:"Đặt nội dung theo khuôn triển khai đã được xưởng xác nhận; đường cắt, gấp và lớp in cần phân biệt rõ. Gửi bản xem trước từng mặt và ảnh hộp dựng. Nội dung nhãn sản phẩm do bên đặt in kiểm tra và duyệt.",
    faqs:[{q:"Hộp giấy trên trang là hộp loại nào?",a:"Ảnh minh họa là hộp giấy gấp, không mặc định là hộp cứng bọc giấy hoặc hộp nam châm. Gửi cấu tạo mong muốn để xưởng xác nhận khả năng nhận và báo giá."},{q:"Có cần làm mẫu trước khi in số lượng không?",a:"Với hộp cần khớp sản phẩm, nên trao đổi phương án kiểm tra khuôn và mẫu thử. Chi phí, vật liệu và thời gian làm mẫu phải được xác nhận riêng trước khi thực hiện."}]
  },
  {
    slug:"the-treo",name:"In thẻ treo",shortName:"Thẻ treo",group:"packaging",aliases:"tag san pham hang tag the bai mac quan ao tag treo",
    description:"Thẻ treo gắn trên hàng hóa hoặc quà tặng để giới thiệu thương hiệu, giá và hướng dẫn sử dụng. Chọn khổ thẻ, lỗ treo và dây theo cách gắn thực tế.",
    uses:["Tag sản phẩm","Thẻ quà tặng","Thông tin chăm sóc sản phẩm"],sizes:["5 × 9 cm","4 × 8 cm","Theo hình bế riêng"],papers:["Giấy couche","Giấy kraft","Giấy mỹ thuật"],finishes:["Đục lỗ","Đục lỗ, tham khảo dây treo","Tham khảo bế hình"],
    checks:[{label:"Mặt in và thông tin",text:"Nêu một hay hai mặt, nội dung chung hay khác theo sản phẩm. Kiểm tra mã hàng, giá, mã QR hoặc thông tin chăm sóc nếu có."},{label:"Lỗ treo và dây",text:"Ghi vị trí lỗ, loại dây và nhu cầu có kèm dây hay chỉ in thẻ. Để khoảng an toàn giữa lỗ và nội dung."},{label:"Hình bế và số mẫu",text:"Nếu thẻ cắt theo hình, gửi đường bao và kích thước lớn nhất. Ghi số thẻ của từng thiết kế, không chỉ tổng số lượng."}],
    fileGuide:"Gửi hai mặt thẻ, kích thước thành phẩm và vị trí lỗ treo. Với hình đặc biệt, để đường bế riêng; gửi kèm ảnh sản phẩm và cách buộc dây để kiểm tra chiều đọc khi treo.",
    faqs:[{q:"Thẻ treo và tag sản phẩm có khác nhau không?",a:"Trong ngữ cảnh này là cùng nhóm thẻ giấy gắn lên sản phẩm hoặc quà bằng dây. Trang dùng chung một dịch vụ để chọn khổ, nội dung và cách treo."},{q:"Báo giá có kèm dây treo không?",a:"Bạn ghi rõ cần thẻ rời hay kèm dây. Xưởng xác nhận loại dây, cách đóng gói và phần bao gồm trong báo giá trước khi chốt."}]
  }
];
export const printServiceBySlug: Record<string,PrintService|undefined> = Object.assign(Object.create(null), Object.fromEntries(PRINT_SERVICES.map(s=>[s.slug,s])));
export const printServicePath = (service: PrintService) => "/dich-vu-in/" + service.slug;
export const printServiceImage = (service: PrintService) => "/images/print-services-tet/" + service.slug + ".webp";
export const PRINT_FILE_STATES = [
 {id:"ready",label:"Đã có file",guide:"Gửi file PDF hoặc file thiết kế kèm ảnh xem trước qua Zalo sau khi xem lại yêu cầu. Xưởng kiểm kích thước, chữ và phần gia công trước khi báo giá."},
 {id:"design",label:"Chưa có thiết kế",guide:"Chuẩn bị logo, nội dung đã chốt và ảnh tham khảo. Xưởng trao đổi phạm vi thiết kế và chi phí nếu có trước khi thực hiện."},
 {id:"reprint",label:"In lại mẫu cũ",guide:"Gửi mã đơn hoặc file/mẫu đã duyệt trước đây. Ghi rõ phần thay đổi; xưởng xác nhận lại file, giấy và giá trước khi in lại."}
] as const;
export {PRINT_QUOTE_FORM_ID} from "./print-service-navigation";
export const PRINT_COMPARISONS = [
 {id:"giay",title:"Kraft và couche",left:"Giấy kraft",right:"Giấy couche",leftText:"Nền nâu, bề mặt có vân giấy; cần tính đến màu nền khi thiết kế.",rightText:"Bề mặt tráng phủ mịn; phù hợp bố cục có nhiều hình và mảng màu.",note:"Màu giấy, độ dày và độ cứng cần đối chiếu mẫu giấy thực tế."},
 {id:"can-mang",title:"Cán mờ và cán bóng",left:"Cán mờ",right:"Cán bóng",leftText:"Phản chiếu dịu, tạo cảm giác bề mặt trầm hơn.",rightText:"Phản chiếu rõ khi nghiêng dưới ánh sáng; cân nhắc vị trí chữ và mã QR.",note:"Vùng cần viết tay, ký hoặc đóng dấu cần được kiểm tra riêng; không mặc định cán màng sẽ viết được."},
 {id:"ep-kim",title:"In thường và ép kim",left:"In màu vàng",right:"Ép kim vàng",leftText:"Màu vàng tạo bằng mực in, không có phản xạ kim loại như nhũ ép.",rightText:"Lớp nhũ phản chiếu theo góc nhìn; cần file và phương án gia công riêng.",note:"Ảnh chỉ minh họa hiệu ứng. Loại nhũ, giấy và chi tiết có thể thực hiện được xưởng xác nhận trước khi chốt."}
] as const;
export type PrintServiceOptions = {fileState?:string;size?:string; paper?:string; finish?:string; sides?:string; quantity?:string; detail?:string};
export function printServiceQuote(service:PrintService, options:PrintServiceOptions = {}):Partial<QuoteDraft> {
  const selected = (value:string|undefined, allowed:string[]) => value && allowed.includes(value) ? value : MATERIAL_ADVICE;
  const size = selected(options.size, service.sizes);
  return {product:service.name, material:service.group === "packaging" ? "Giấy bao bì" : "Giấy in ấn", size:size===MATERIAL_ADVICE ? "" : size, sizeUnknown:size===MATERIAL_ADVICE,
    quantity:options.quantity?.trim() || "", sampleCode:"", sampleTitle:"", sampleImage:"",
    note:["Giấy: " + selected(options.paper,service.papers), "Gia công: " + selected(options.finish,service.finishes), "Số mặt/nội dung: " + selected(options.sides,["1 mặt","2 mặt","Bìa và ruột theo file"]), "Tình trạng file: " + (PRINT_FILE_STATES.find(s=>s.id===options.fileState)?.label || "Chưa rõ, nhờ xưởng tư vấn"), options.detail?.trim(), "Nhờ xưởng kiểm tra quy cách, xác nhận vật liệu, giá và thời gian trước khi đặt in."].filter(Boolean).join("\n")};
}
