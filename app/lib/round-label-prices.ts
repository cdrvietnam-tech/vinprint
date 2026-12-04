import {newQuoteContext} from "./quote-request";
// Giá combo tem tròn đọc thẳng từ bảng giá đang công bố (nội dung quản trị), không có bảng giá thứ hai.
// Dòng hợp lệ: "1.000 tem tròn 5 cm: 229.000đ".
export type RoundLabelPrice = { sizeCm: number; perThousand: number };

export function parseRoundLabelPrices(lines: string[]): RoundLabelPrice[] {
  const found = new Map<number, number>();
  for (const line of lines) {
    const match = /^\s*1\.000 tem tròn (\d+(?:[.,]\d+)?) cm:\s*([\d.]+)\s*đ\s*$/i.exec(line);
    if (!match) continue;
    const size = Number(match[1].replace(",", "."));
    const price = Number(match[2].replace(/\./g, ""));
    if (Number.isFinite(size) && size > 0 && Number.isInteger(price) && price > 0 && !found.has(size)) found.set(size, price);
  }
  return [...found.entries()].map(([sizeCm, perThousand]) => ({ sizeCm, perThousand })).sort((a, b) => a.sizeCm - b.sizeCm);
}

export const ROUND_LABEL_OFFERS = { freeDesignFrom: 200_000, freeShipFrom: 500_000 } as const;

/** Tạm tính theo số combo 1.000 tem; đơn lớn xưởng có thể báo giá tốt hơn. */
export function estimateRoundLabels(price: RoundLabelPrice, thousands: number) {
  const total = price.perThousand * thousands;
  return {
    total,
    quantity: thousands * 1000,
    freeDesign: total >= ROUND_LABEL_OFFERS.freeDesignFrom,
    freeShip: total >= ROUND_LABEL_OFFERS.freeShipFrom,
  };
}

export function vnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(amount)}đ`;
}


export const ROUND_LABEL_MATERIALS = [
  {id:"paper",label:"Decal giấy",quoteMaterial:"Decal giấy",hint:"Phù hợp hộp, túi giấy và sản phẩm khô.",priced:true},
  {id:"plastic",label:"Decal nhựa chống nước",quoteMaterial:"Decal nhựa chống nước",hint:"Phù hợp chai lọ, đồ uống và bao bì cần độ bền ẩm.",priced:false},
  {id:"clear",label:"Decal trong",quoteMaterial:"Decal trong",hint:"Giữ nền trong, phù hợp chai và hũ thủy tinh.",priced:false},
  {id:"metal",label:"Decal vàng / bạc",quoteMaterial:"Decal ánh kim",hint:"Bề mặt ánh kim cho nhãn thương hiệu và quà tặng.",priced:false},
  {id:"hologram",label:"Hologram 7 màu",quoteMaterial:"Decal ánh kim",hint:"Hiệu ứng chuyển sắc cho logo và hộp quà.",priced:false},
  {id:"uv",label:"Tem UV DTF",quoteMaterial:"UV DTF",hint:"Logo nổi, không nền; xưởng báo theo khổ và file in.",priced:false},
] as const;
export type RoundLabelMaterialId = typeof ROUND_LABEL_MATERIALS[number]["id"];

/** Giá combo công bố chỉ dùng cho giấy; không nhân hệ số để đoán giá chất liệu khác. */
export function roundLabelQuote(price:RoundLabelPrice,thousands:number,materialId:RoundLabelMaterialId){
 const material=ROUND_LABEL_MATERIALS.find(m=>m.id===materialId)??ROUND_LABEL_MATERIALS[0];
 const estimate=estimateRoundLabels(price,thousands);
 const quantity=new Intl.NumberFormat("vi-VN").format(estimate.quantity)+" tem";
 return {...newQuoteContext({size:`Tròn ${price.sizeCm} cm`,sizeUnknown:false}),material:material.quoteMaterial,product:`Tem tròn ${price.sizeCm} cm — ${material.label}`,quantity,total:material.priced?estimate.total:null,
 note:material.priced?`Chất liệu: ${material.label}. Tạm tính theo bảng giá: ${vnd(estimate.total)} (${quantity}, tròn ${price.sizeCm} cm).`:`Chất liệu: ${material.label}; ${quantity}, tròn ${price.sizeCm} cm. Nhờ xưởng báo giá theo chất liệu và file; chưa có giá tạm tính.`};
}
