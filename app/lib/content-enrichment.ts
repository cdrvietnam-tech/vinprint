import type { ContentPageData, ContentSection } from "./content-pages";

// Nội dung bổ sung ngày 30/11/2026 cho các trang ngành và hướng dẫn còn mỏng (dưới 200 từ, chưa có hỏi đáp).
// Nguyên tắc: chỉ viết kiến thức chọn và dán tem; không thêm giá, thời gian giao hay cam kết chưa được chủ duyệt.
// Điều kiện đã duyệt: miễn phí thiết kế đơn từ 200.000đ, freeship toàn quốc đơn từ 500.000đ.
type Enrichment = { sections: ContentSection[]; faqs: { q: string; a: string }[]; related: { label: string; href: string }[] };
const UPDATED_AT = "2026-11-30";
const QUOTE_NOTE = "Giá phụ thuộc chất liệu, kích thước và số lượng; xưởng báo giá qua Zalo trong giờ làm việc 09:00–17:30 trước khi in.";

const industry: Record<string, Enrichment> = {
  "thuc-pham": {
    sections: [
      {
        heading: "Chọn tem theo cách bảo quản thực phẩm",
        paragraphs: [
          "Cùng là thực phẩm nhưng điều kiện bảo quản quyết định chất liệu tem. Hàng khô để kệ như bánh, hạt, trà chỉ cần tem giấy. Hàng để tủ mát hoặc tủ đông sẽ đọng nước trên bề mặt nên cần tem nhựa. Hàng có dầu mỡ như sa tế, muối ớt, đồ chiên cần lớp cán màng để vết dầu không thấm vào mặt in.",
          "Nếu một sản phẩm vừa bán tại chỗ vừa ship lạnh, hãy chọn theo điều kiện khắc nghiệt hơn. Đổi chất liệu giữa chừng thường tốn hơn việc chọn đúng từ đầu.",
        ],
        table: {
          caption: "Gợi ý chất liệu tem theo nhóm thực phẩm",
          columns: ["Nhóm sản phẩm", "Điều kiện", "Chất liệu gợi ý"],
          rows: [
            ["Bánh, kẹo, hạt, trà", "Khô, để kệ", "Tem giấy, có thể cán màng"],
            ["Sữa hạt, nước ép, yaourt", "Tủ mát, đọng nước", "Tem nhựa chống nước"],
            ["Đồ đông lạnh, kem", "Tủ đông", "Tem nhựa, dán khi bao bì còn khô"],
            ["Sa tế, mắm, đồ chiên", "Dầu mỡ, rót vương", "Tem nhựa cán màng"],
            ["Hũ mứt, mật ong làm quà", "Cần thấy sản phẩm", "Tem nhựa trong hoặc tem giấy kraft"],
          ],
        },
      },
      {
        heading: "Bố cục thông tin trên tem thực phẩm",
        paragraphs: [
          "Tem thực phẩm thường phải chứa nhiều chữ trên diện tích nhỏ. Cách gọn nhất là tách hai tem: tem chính mặt trước mang tên sản phẩm, logo và khối lượng; tem phụ mặt sau mang thành phần, hướng dẫn bảo quản, ngày sản xuất, hạn dùng và thông tin cơ sở.",
          "Xưởng in đúng nội dung khách đã duyệt. Chủ sản phẩm tự kiểm tra nội dung nhãn theo quy định ghi nhãn hàng hóa hiện hành và yêu cầu của nơi bán trước khi gửi in.",
        ],
        bullets: [
          "Chừa ô trống nếu ngày sản xuất, hạn dùng ghi tay hoặc đóng dấu",
          "Chữ thành phần không nên nhỏ hơn mức đọc được ở khoảng cách cầm tay",
          "Mã vạch cần nền sáng, đủ lề trắng hai bên để máy quét đọc được",
          "Tem niêm phong nắp giúp khách biết sản phẩm còn nguyên",
        ],
        links: [{ href: "/san-pham/tem-phu-san-pham", label: "Tem phụ sản phẩm" }],
      },
      {
        heading: "Số lượng và cách đặt cho bếp nhỏ, bán online",
        paragraphs: [
          "Bếp tại nhà và shop online thường có nhiều vị, mỗi vị bán không nhiều. Thay vì in mỗi vị một đơn, hãy gom các vị cùng kích thước tem vào một lần in và ghi rõ số lượng từng mẫu. Một mẫu tem chung kèm ô đánh dấu vị cũng là cách tiết kiệm cho giai đoạn thử thị trường.",
          "Miễn phí thiết kế cho đơn từ 200.000đ, freeship toàn quốc cho đơn từ 500.000đ. " + QUOTE_NOTE,
        ],
      },
    ],
    faqs: [
      { q: "Tem dán hộp nhựa để tủ đông có bong không?", a: "Nên dùng tem nhựa và dán khi hộp còn khô, ở nhiệt độ phòng, rồi mới cấp đông. Dán lên bề mặt đã đọng sương là nguyên nhân bong phổ biến nhất. Hãy thử vài hộp trước khi in số lượng lớn." },
      { q: "Tem có dán trực tiếp lên thực phẩm được không?", a: "Tem nhãn dùng để dán lên bao bì, không dán trực tiếp lên thực phẩm. Nếu cần nhãn tiếp xúc thực phẩm, bạn nên trao đổi yêu cầu cụ thể với xưởng trước." },
      { q: "Mỗi vị chỉ cần vài chục tem có in được không?", a: "Được. VinPrint nhận số lượng ít; gom các vị cùng kích thước vào một đơn và ghi số lượng từng mẫu để xưởng báo giá chính xác." },
      { q: "Tem giấy có bị nhòe khi dính dầu không?", a: "Tem giấy không cán màng dễ thấm dầu và ố. Với sản phẩm có dầu mỡ, nên chọn tem nhựa hoặc tem giấy cán màng và thử trên bao bì thật." },
    ],
    related: [
      { label: "Tem nhựa chống nước", href: "/san-pham/tem-nhua-chong-nuoc" },
      { label: "Tem giấy", href: "/san-pham/tem-giay" },
      { label: "Cách chọn chất liệu tem", href: "/huong-dan/chon-chat-lieu-tem" },
    ],
  },
  "do-uong": {
    sections: [
      {
        heading: "Vì sao tem đồ uống hay bong và cách tránh",
        paragraphs: [
          "Chai, ly đồ uống gặp cùng lúc ba thứ khó cho tem: nước đọng do chênh nhiệt, bề mặt cong và tay cầm liên tục. Tem giấy hút ẩm sẽ nhăn và rách sau vài giờ trong thùng đá. Vì vậy đồ uống lạnh gần như luôn cần tem nhựa chống nước.",
          "Thứ tự thao tác cũng quan trọng: dán tem lên chai khô ở nhiệt độ phòng, miết từ giữa ra hai bên, để keo ổn định rồi mới làm lạnh. Dán lên chai vừa lấy từ tủ mát ra thì keo bám lên lớp hơi nước chứ không bám vào chai.",
        ],
        bullets: [
          "Dán khi chai khô, sạch, không dính dầu hay bụi",
          "Miết từ giữa ra mép để đẩy bọt khí",
          "Bo góc tem để giảm bong mép khi cầm",
          "Thử ngâm thùng đá vài giờ trước khi in nhiều",
        ],
        links: [{ href: "/blog/tem-tet-chai-do-uong-lanh", label: "Tem cho chai đồ uống lạnh: thử trước khi in nhiều" }],
      },
      {
        heading: "Chọn tem theo loại bao bì đồ uống",
        paragraphs: [
          "Mỗi loại bao bì có vùng dán và độ cong khác nhau. Đo trên bao bì thật, không ước lượng theo dung tích.",
        ],
        table: {
          caption: "Gợi ý tem theo bao bì đồ uống",
          columns: ["Bao bì", "Lưu ý", "Chất liệu gợi ý"],
          rows: [
            ["Chai nhựa PET", "Thân có gân, chỉ dán vùng phẳng", "Tem nhựa chống nước"],
            ["Chai thủy tinh", "Đọng nước nhiều khi lạnh", "Tem nhựa hoặc tem nhựa trong"],
            ["Ly nhựa, ly giấy", "Thành ly côn, tem chữ nhật dễ nhăn", "Tem tròn hoặc tem nhỏ, nhựa"],
            ["Túi zip, túi đáy đứng", "Bề mặt mềm, hay gập", "Tem nhựa, kích thước vừa phải"],
            ["Lon, bình giữ nhiệt", "Kim loại trơn", "Tem nhựa hoặc UV DTF cho logo"],
          ],
        },
      },
      {
        heading: "Tem cho quán và thương hiệu đồ uống mới",
        paragraphs: [
          "Quán mới mở thường cần ba loại: tem logo dán ly, tem niêm phong nắp cho đơn giao đi và tem ghi món hoặc ghi chú. In cùng một lần giúp màu logo đồng đều. Với ly côn, tem tròn 4–5 cm là lựa chọn an toàn vì ít nhăn hơn tem chữ nhật dài.",
          "Miễn phí thiết kế cho đơn từ 200.000đ, freeship toàn quốc cho đơn từ 500.000đ. " + QUOTE_NOTE,
        ],
        links: [{ href: "/#bang-gia", label: "Tính nhanh giá tem tròn" }],
      },
    ],
    faqs: [
      { q: "Tem dán chai để thùng đá có bong không?", a: "Tem nhựa chống nước dán đúng cách chịu được đọng nước và ngâm đá tốt hơn nhiều so với tem giấy. Hãy dán khi chai khô, để keo ổn định rồi mới làm lạnh, và thử vài chai trước khi in số lượng lớn." },
      { q: "Ly côn nên dùng tem hình gì?", a: "Tem tròn hoặc tem nhỏ ít bị nhăn trên thành ly côn. Tem chữ nhật dài dễ vênh hai đầu; nếu vẫn muốn dùng, cần thiết kế cong theo độ côn của ly." },
      { q: "Tem trong có hợp với đồ uống màu sẫm không?", a: "Chữ in trên tem trong phụ thuộc màu nước phía sau. Với đồ uống màu sẫm nên dùng chữ sáng hoặc thêm nền trắng dưới phần chữ; xưởng tư vấn khi xem file." },
      { q: "Có in tem niêm phong nắp ly không?", a: "Có. Tem niêm phong dạng dài dán vắt qua nắp và thành ly, in theo kích thước ly bạn gửi." },
    ],
    related: [
      { label: "Tem nhựa chống nước", href: "/san-pham/tem-nhua-chong-nuoc" },
      { label: "Tem nhựa trong", href: "/san-pham/tem-nhua-trong" },
      { label: "In tem dán chai lọ", href: "/nganh/chai-lo" },
      { label: "Cách đo kích thước tem", href: "/huong-dan/chon-kich-thuoc-tem" },
      { label: "Tem trà, cà phê làm quà Tết", href: "/nganh/tem-tra-ca-phe-tet" },
    ],
  },
  "chai-lo": {
    sections: [
      {
        heading: "Đo vùng dán trên chai lọ",
        paragraphs: [
          "Sai kích thước là lỗi tốn kém nhất khi in tem chai lọ. Chiều cao tem lấy theo đoạn thân thẳng, bỏ phần vai và phần đáy bo tròn. Chiều ngang lấy theo phần mặt trước muốn thấy, hoặc theo chu vi nếu muốn tem quấn vòng.",
          "Cách nhanh nhất: quấn một dải giấy quanh chai, đánh dấu chỗ hai đầu gặp nhau để có chu vi, rồi trừ đi vài milimet để hai mép tem không chồng lên nhau. Cắt thử một mẫu giấy đúng kích thước, dán lên chai và chụp ảnh gửi xưởng.",
        ],
        bullets: [
          "Đo bằng milimet trên chai thật, sau khi đã rót hàng",
          "Chừa 2–3 mm so với mép vùng thẳng",
          "Chai có gân hoặc rãnh: chỉ dán trong vùng phẳng",
          "Chai côn (trên nhỏ dưới to): tem cần vẽ cong, báo xưởng trước",
        ],
      },
      {
        heading: "Chất liệu theo vật liệu chai",
        paragraphs: [
          "Thủy tinh và nhựa cứng bám tem tốt nhất. Nhựa mềm bóp được (tuýp, chai xịt mềm) làm tem bị co giãn theo, cần tem nhựa dẻo và kích thước nhỏ hơn. Chai sẫm màu hợp tem có nền, chai trong hợp tem nhựa trong để khoe sản phẩm.",
        ],
        table: {
          caption: "Gợi ý chất liệu tem theo vật liệu chai lọ",
          columns: ["Vật liệu chai", "Đặc điểm", "Chất liệu gợi ý"],
          rows: [
            ["Thủy tinh trong", "Trơn, bám tốt, thấy sản phẩm", "Tem nhựa trong hoặc tem nhựa"],
            ["Thủy tinh nâu, sẫm", "Cần tương phản", "Tem nhựa nền trắng, tem ánh kim"],
            ["Nhựa cứng PET, HDPE", "Phổ biến, bám tốt", "Tem nhựa chống nước"],
            ["Nhựa mềm, tuýp bóp", "Co giãn khi dùng", "Tem nhựa dẻo, kích thước nhỏ"],
            ["Hũ thiếc, nhôm", "Kim loại trơn", "Tem nhựa, UV DTF cho logo"],
          ],
        },
        links: [{ href: "/huong-dan/chon-chat-lieu-tem", label: "So sánh chi tiết các chất liệu tem" }],
      },
      {
        heading: "Tem nắp, tem cổ chai và tem niêm phong",
        paragraphs: [
          "Ngoài tem thân, chai lọ thường cần thêm tem tròn trên nắp để nhận diện khi xếp trong thùng, tem cổ chai làm điểm nhấn và tem niêm phong vắt qua nắp. Đặt chung một lần in để đồng màu và tiết kiệm công.",
          "Miễn phí thiết kế cho đơn từ 200.000đ, freeship toàn quốc cho đơn từ 500.000đ. " + QUOTE_NOTE,
        ],
      },
    ],
    faqs: [
      { q: "Chai tròn nên in tem quấn hết vòng hay chỉ mặt trước?", a: "Tem mặt trước dễ dán và ít lỗi hơn. Tem quấn vòng cần đo chu vi chính xác và chừa khe hở vài milimet để hai mép không chồng nhau. Gửi ảnh chai để xưởng tư vấn." },
      { q: "Tem dán chai dầu, tinh dầu có bị nhòe không?", a: "Dầu có thể làm ố tem giấy và yếu keo ở mép. Nên dùng tem nhựa cán màng và thử nhỏ vài giọt sản phẩm lên mẫu trước khi in nhiều." },
      { q: "Chai nhỏ 10 ml in tem được không?", a: "Được. Chai nhỏ cần tem hẹp và chữ gọn; hãy ưu tiên tên sản phẩm và dung tích ở mặt chính, phần còn lại đưa sang hộp hoặc tem phụ." },
      { q: "Chưa biết kích thước tem thì làm sao?", a: "Gửi ảnh chai kèm thước đo hoặc cho biết dung tích và loại chai qua Zalo. Xưởng gợi ý kích thước để bạn cắt giấy thử trước khi chốt." },
    ],
    related: [
      { label: "Tem nhựa trong", href: "/san-pham/tem-nhua-trong" },
      { label: "Tem nhựa chống nước", href: "/san-pham/tem-nhua-chong-nuoc" },
      { label: "In tem nhãn mỹ phẩm", href: "/nganh/my-pham" },
      { label: "In tem nhãn đồ uống", href: "/nganh/do-uong" },
      { label: "Cách đo kích thước tem", href: "/huong-dan/chon-kich-thuoc-tem" },
    ],
  },
  handmade: {
    sections: [
      {
        heading: "Tem cho từng loại đồ handmade",
        paragraphs: [
          "Đồ handmade bán bằng câu chuyện và cảm giác chăm chút, nên tem cần hợp chất liệu sản phẩm. Nến thơm và xà phòng tỏa nhiệt hoặc có dầu, cần tem chịu được. Đồ len, vải thường dùng thẻ treo hoặc tem dán túi. Trang sức nhỏ hợp tem niêm phong hộp và sticker cảm ơn.",
        ],
        table: {
          caption: "Gợi ý tem theo loại sản phẩm handmade",
          columns: ["Sản phẩm", "Lưu ý", "Chất liệu gợi ý"],
          rows: [
            ["Nến thơm hũ thủy tinh", "Hũ ấm lên khi đốt", "Tem nhựa, tem nhựa trong; cảnh báo an toàn ở đáy hũ"],
            ["Xà phòng, sáp thơm", "Có dầu, ẩm", "Tem nhựa dán ngoài lớp bọc, không dán trực tiếp"],
            ["Bánh, mứt nhà làm", "Xem trang thực phẩm", "Tem giấy cho hàng khô, tem nhựa cho hàng lạnh"],
            ["Trang sức, phụ kiện", "Hộp và túi nhỏ", "Tem tròn niêm phong, tem ánh kim"],
            ["Túi vải, đồ len", "Không dán lên vải", "Tem dán bao bì, sticker cảm ơn"],
          ],
        },
        links: [{ href: "/nganh/thuc-pham", label: "In tem nhãn thực phẩm" }],
      },
      {
        heading: "Bộ tem khởi đầu cho shop nhỏ",
        paragraphs: [
          "Shop mới không cần in thật nhiều loại. Ba món sau đủ để gói hàng trông chỉn chu: một tem logo tròn dùng chung cho mọi sản phẩm, một tem cảm ơn dán túi hoặc hộp ship, và một tem thông tin chừa ô trống để viết tay tên mùi, vị hoặc ngày làm.",
          "Dùng chung một kích thước tem cho nhiều sản phẩm giúp in số lượng nhiều hơn trên mỗi mẫu, giá mỗi tem tốt hơn so với chia nhỏ nhiều kích thước.",
        ],
        bullets: [
          "Tem logo tròn 3–4 cm: dán hộp, túi, nắp hũ",
          "Tem cảm ơn: tạo cảm giác quà tặng khi mở hàng",
          "Tem thông tin có ô viết tay: linh hoạt cho mẻ nhỏ",
          "Sticker tặng kèm: khách dán lên đồ dùng, thương hiệu được nhắc lại",
        ],
        links: [{ href: "/#bang-gia", label: "Tính nhanh giá tem tròn" }, { href: "/san-pham/sticker-trang-tri", label: "Sticker trang trí" }],
      },
      {
        heading: "Chưa có thiết kế vẫn bắt đầu được",
        paragraphs: [
          "Nhiều shop handmade chỉ có tên và một ý tưởng màu. Gửi tên shop, vài ảnh sản phẩm và phong cách muốn hướng tới (mộc, tối giản, dễ thương, sang) qua Zalo. Miễn phí thiết kế cho đơn từ 200.000đ, tối đa 3 lần chỉnh sửa; freeship toàn quốc cho đơn từ 500.000đ.",
          "Trong lúc chờ, bạn có thể dùng công cụ miễn phí trên web để tách nền logo hoặc làm nét ảnh trước khi gửi.",
        ],
        links: [{ href: "/cong-cu-mien-phi", label: "Công cụ ảnh và file miễn phí" }],
      },
    ],
    faqs: [
      { q: "Shop mới chỉ cần 50–100 tem có in được không?", a: "Được. VinPrint nhận số lượng ít để shop thử bao bì trước khi đặt nhiều." },
      { q: "Tem dán hũ nến có chịu được nhiệt không?", a: "Tem nhựa dán ở thân hũ thủy tinh dùng được trong điều kiện đốt nến thông thường, nhưng không nên dán sát miệng hũ. Hãy đốt thử một hũ có tem trước khi in số lượng lớn." },
      { q: "Tôi chỉ có logo vẽ tay, có in được không?", a: "Gửi ảnh chụp rõ hoặc bản scan. Xưởng xem và tư vấn cách làm lại cho nét; đơn từ 200.000đ được miễn phí thiết kế." },
      { q: "Một tờ in nhiều mẫu sticker khác nhau được không?", a: "Hãy gửi các mẫu và số lượng từng mẫu qua Zalo để xưởng xem cách ghép và báo giá trước khi in." },
    ],
    related: [
      { label: "Tem giấy", href: "/san-pham/tem-giay" },
      { label: "Sticker trang trí", href: "/san-pham/sticker-trang-tri" },
      { label: "Lỗi thiết kế tem thường gặp", href: "/blog/loi-thiet-ke-tem-nhan" },
    ],
  },
  "my-pham": {
    sections: [],
    faqs: [
      { q: "Tem mỹ phẩm để trong phòng tắm có bong không?", a: "Phòng tắm ẩm và có hơi nước nóng nên cần tem nhựa chống nước, dán lên chai khô và sạch. Tem giấy không phù hợp cho sản phẩm dùng trong phòng tắm." },
      { q: "Chai serum nhỏ nên để những thông tin gì trên tem?", a: "Mặt chính ưu tiên tên thương hiệu, tên sản phẩm và dung tích. Thành phần và hướng dẫn dùng nên đưa sang hộp giấy hoặc tem phụ để chữ không quá nhỏ." },
      { q: "Tem có bị ố khi dính tinh dầu, serum không?", a: "Dầu có thể làm ố tem không cán màng. Nên chọn tem nhựa cán màng và thử nhỏ sản phẩm lên mẫu tem trước khi in nhiều." },
      { q: "Có in tem ánh kim cho dòng cao cấp không?", a: "Có. Tem vàng, bạc ánh kim và hologram phù hợp làm điểm nhấn logo. Nên xem mẫu vật liệu và thử trên bao bì thật trước khi chốt." },
    ],
    related: [
      { label: "Tem nhựa trong", href: "/san-pham/tem-nhua-trong" },
      { label: "Tem vàng ánh kim", href: "/san-pham/tem-vang" },
      { label: "In tem dán chai lọ", href: "/nganh/chai-lo" },
      { label: "Tem cho hũ kem", href: "/blog/tem-cho-hu-kem" },
      { label: "Cách chọn chất liệu tem", href: "/huong-dan/chon-chat-lieu-tem" },
    ],
  },
};

const guides: Record<string, Enrichment> = {
  "chon-kich-thuoc-tem": {
    sections: [
      {
        heading: "Kích thước tem thường dùng theo bao bì",
        paragraphs: [
          "Bảng dưới là điểm bắt đầu để cắt giấy thử, không thay cho việc đo trên bao bì thật. Cùng dung tích nhưng mỗi mẫu chai, hũ có vùng phẳng khác nhau.",
        ],
        table: {
          caption: "Kích thước tem tham khảo theo bao bì",
          columns: ["Bao bì", "Kích thước tem hay dùng", "Ghi chú"],
          rows: [
            ["Nắp hũ, niêm phong hộp", "Tròn 3 cm", "Nhỏ gọn, hợp logo"],
            ["Hũ 100–200 ml, ly nhựa", "Tròn 4–5 cm", "Phổ biến nhất cho shop nhỏ"],
            ["Hộp bánh, túi giấy", "Tròn 5–6 cm", "Logo nhìn rõ từ xa"],
            ["Chai 250–500 ml", "Chữ nhật, cao theo vùng thân thẳng", "Đo trên chai thật"],
            ["Túi zip", "Chữ nhật hoặc vuông, chừa mép túi", "Tránh vùng gập đáy"],
          ],
        },
        links: [{ href: "/#bang-gia", label: "Tính nhanh giá tem tròn 3–6 cm" }],
      },
      {
        heading: "Bốn bước đo để không in sai",
        paragraphs: [
          "Phần lớn đơn phải in lại là do đo ước lượng. Bốn bước sau mất chưa tới năm phút và tránh được lỗi đó.",
        ],
        bullets: [
          "Bước 1: xác định vùng phẳng hoặc vùng thân thẳng, bỏ phần bo cong",
          "Bước 2: đo ngang và cao bằng thước, tính theo milimet",
          "Bước 3: trừ mỗi cạnh 2–3 mm để tem không chạm mép cong",
          "Bước 4: cắt giấy đúng kích thước, dán thử, chụp ảnh gửi xưởng",
        ],
      },
      {
        heading: "Tem tròn, vuông, chữ nhật hay cắt theo hình?",
        paragraphs: [
          "Tem tròn và bo góc ít bong mép nhất vì không có góc nhọn. Tem chữ nhật chứa được nhiều chữ nhất trên chai. Tem cắt theo hình logo nổi bật nhưng chi tiết quá nhỏ hoặc góc quá nhọn sẽ khó bóc và dễ rách; nên làm đường viền mềm quanh hình.",
        ],
        links: [{ href: "/huong-dan/ky-thuat-in-tem", label: "Kỹ thuật in và cắt bế tem" }],
      },
    ],
    faqs: [
      { q: "Tem tròn 5 cm dán vừa hũ bao nhiêu ml?", a: "Tùy mẫu hũ. Tem tròn 5 cm thường hợp nắp hoặc thân hũ cỡ 150–250 ml, nhưng cần đo vùng phẳng trên hũ thật vì mỗi mẫu khác nhau." },
      { q: "Nên để tem to hết cỡ vùng dán không?", a: "Không nên. Chừa 2–3 mm mỗi cạnh giúp dễ dán thẳng và tránh mép tem trùm lên chỗ cong gây bong." },
      { q: "Chưa có bao bì trong tay thì chọn kích thước thế nào?", a: "Hãy chờ có bao bì mẫu rồi đo. Nếu gấp, gửi link hoặc thông số bao bì từ nhà cung cấp để xưởng gợi ý, và in số lượng ít trước." },
      { q: "Kích thước lẻ như 4,5 × 7,2 cm có in được không?", a: "Được. Tem được cắt theo kích thước bạn yêu cầu; gửi số đo qua Zalo để xưởng báo giá." },
    ],
    related: [
      { label: "Cách chọn chất liệu tem", href: "/huong-dan/chon-chat-lieu-tem" },
      { label: "In tem dán chai lọ", href: "/nganh/chai-lo" },
      { label: "Bài viết: cách chọn kích thước tem nhãn", href: "/blog/cach-chon-kich-thuoc-tem-nhan" },
      { label: "Kho mẫu tem tham khảo", href: "/mau-tem-moi" },
    ],
  },
  "ky-thuat-in-tem": {
    sections: [
      {
        heading: "Chuẩn bị file in đúng từ đầu",
        paragraphs: [
          "File tốt giúp tem ra đúng màu, đúng nét và không phải sửa nhiều lần. Logo và chữ nên ở dạng vector (AI, PDF, SVG) để phóng to không vỡ. Ảnh chụp cần đủ độ phân giải ở đúng kích thước in. Chữ nên chuyển thành đường nét hoặc gửi kèm phông để không bị nhảy phông.",
        ],
        bullets: [
          "Vector cho logo và chữ; ảnh từ 300 dpi ở kích thước in",
          "Chừa lề an toàn 2 mm: không đặt chữ sát mép cắt",
          "Nền màu tràn ra ngoài đường cắt 1–2 mm để không hở viền trắng",
          "Ghi rõ kích thước thành phẩm và số lượng từng mẫu",
        ],
        links: [{ href: "/blog/chuan-bi-file-in-tem-khong-bi-mo", label: "Chuẩn bị file in tem không bị mờ" }, { href: "/cong-cu-mien-phi", label: "Công cụ làm nét, tách nền miễn phí" }],
      },
      {
        heading: "Vì sao màu in khác màu trên màn hình",
        paragraphs: [
          "Màn hình phát sáng bằng ba màu RGB, còn máy in pha mực CMYK trên vật liệu. Màu rất tươi trên điện thoại như xanh neon hay cam huỳnh quang thường dịu đi khi in. Màu cũng thay đổi theo chất liệu: cùng một file, tem giấy cho màu ấm hơn tem nhựa, tem trong phụ thuộc màu nền phía sau.",
          "Với màu thương hiệu quan trọng, hãy yêu cầu xem mẫu trước khi in số lượng lớn và so trên đúng chất liệu sẽ dùng.",
        ],
      },
      {
        heading: "Chọn lớp hoàn thiện theo nhu cầu",
        paragraphs: [
          "Lớp hoàn thiện quyết định cảm giác cầm và độ bền bề mặt của tem.",
        ],
        table: {
          caption: "So sánh các lớp hoàn thiện tem",
          columns: ["Hoàn thiện", "Hiệu quả", "Hợp với"],
          rows: [
            ["Cán màng bóng", "Màu rực, chống trầy và ẩm", "Đồ uống, thực phẩm, tem cần nổi bật"],
            ["Cán màng mờ", "Dịu, sang, ít lóa", "Mỹ phẩm, quà tặng, phong cách tối giản"],
            ["Không cán", "Mộc, viết tay được", "Tem giấy kraft, tem ghi ngày"],
            ["Ánh kim, hologram", "Bắt sáng, điểm nhấn", "Logo, tem bảo hành, dòng cao cấp"],
            ["UV DTF", "Nổi bóng, không nền", "Logo trên ly, bình, hộp cứng"],
          ],
        },
        links: [{ href: "/blog/can-bong-va-can-mo-cho-tem", label: "Cán bóng và cán mờ cho tem" }, { href: "/san-pham/tem-uv-dtf", label: "Tem UV DTF" }],
      },
    ],
    faqs: [
      { q: "Tôi chỉ có file ảnh JPG, PNG thì in có nét không?", a: "Được nếu ảnh đủ lớn so với kích thước in. Ảnh nhỏ phóng lên sẽ mờ; xưởng kiểm tra file và báo lại trước khi in. Đơn từ 200.000đ được miễn phí thiết kế, có thể vẽ lại logo cho nét." },
      { q: "Vì sao tem in ra hơi khác màu so với điện thoại?", a: "Màn hình hiển thị bằng ánh sáng RGB còn máy in dùng mực CMYK trên vật liệu, nên màu rất tươi thường dịu đi. Hãy duyệt mẫu trên đúng chất liệu nếu màu thương hiệu quan trọng." },
      { q: "Cán màng có bắt buộc không?", a: "Không bắt buộc. Cán màng giúp chống trầy, chống ẩm và bền màu hơn; tem cần viết tay lên thì không nên cán." },
      { q: "Tem cắt theo hình bất kỳ được không?", a: "Được, tem có thể cắt bế theo đường viền. Tránh chi tiết quá nhỏ và góc quá nhọn vì khó bóc và dễ rách." },
    ],
    related: [
      { label: "Cách chọn chất liệu tem", href: "/huong-dan/chon-chat-lieu-tem" },
      { label: "Cách đo kích thước tem", href: "/huong-dan/chon-kich-thuoc-tem" },
      { label: "Lỗi thiết kế tem thường gặp", href: "/blog/loi-thiet-ke-tem-nhan" },
      { label: "Tất cả sản phẩm", href: "/san-pham" },
    ],
  },
};

function apply(pages: Record<string, ContentPageData>, extra: Record<string, Enrichment>) {
  for (const [slug, add] of Object.entries(extra)) {
    const page = pages[slug];
    if (!page) continue;
    const seen = new Set((page.related ?? []).map((link) => link.href));
    page.sections = [...page.sections, ...add.sections];
    page.faqs = [...(page.faqs ?? []), ...add.faqs];
    page.related = [...(page.related ?? []), ...add.related.filter((link) => !seen.has(link.href))];
    page.updatedAt = UPDATED_AT;
  }
}

/** Gọi một lần khi nạp content-pages để ghép nội dung bổ sung vào các trang ngành và hướng dẫn. */
export function enrichContentPages(industryPages: Record<string, ContentPageData>, guidePages: Record<string, ContentPageData>) {
  apply(industryPages, industry);
  apply(guidePages, guides);
}
