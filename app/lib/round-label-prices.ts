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
