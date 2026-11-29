"use client";
import { useState } from "react";
import { estimateRoundLabels, vnd, type RoundLabelPrice } from "../../lib/round-label-prices";

/** Tính nhanh giá combo tem tròn theo bảng giá đang công bố, rồi mở form báo giá kèm con số. */
export default function RoundLabelCalculator({ prices, onQuote }: { prices: RoundLabelPrice[]; onQuote: (product: string, quantity: string, note: string) => void }) {
  const [size, setSize] = useState(prices[Math.min(2, prices.length - 1)]?.sizeCm ?? 0);
  const [thousands, setThousands] = useState(1);
  const price = prices.find((p) => p.sizeCm === size) ?? prices[0];
  if (!price) return null;
  const estimate = estimateRoundLabels(price, thousands);
  const quantityLabel = new Intl.NumberFormat("vi-VN").format(estimate.quantity) + " tem";
  return <div className="vp-round-calc" data-round-calculator>
    <h3>Tính nhanh giá tem tròn</h3>
    <div className="vp-round-calc-row" role="group" aria-label="Chọn đường kính">
      {prices.map((p) => <button type="button" key={p.sizeCm} aria-pressed={p.sizeCm === price.sizeCm} onClick={() => setSize(p.sizeCm)}>{p.sizeCm} cm</button>)}
    </div>
    <label className="vp-round-calc-qty">Số lượng
      <span>
        <button type="button" aria-label="Bớt 1.000 tem" onClick={() => setThousands((n) => Math.max(1, n - 1))} disabled={thousands <= 1}>−</button>
        <output aria-live="polite">{quantityLabel}</output>
        <button type="button" aria-label="Thêm 1.000 tem" onClick={() => setThousands((n) => Math.min(50, n + 1))} disabled={thousands >= 50}>+</button>
      </span>
    </label>
    <p className="vp-round-calc-total">Tạm tính <strong>{vnd(estimate.total)}</strong></p>
    <ul className="vp-round-calc-perks">
      <li className={estimate.freeDesign ? "on" : ""}>{estimate.freeDesign ? "✓ Miễn phí thiết kế" : "Miễn phí thiết kế từ 200.000đ"}</li>
      <li className={estimate.freeShip ? "on" : ""}>{estimate.freeShip ? "✓ Freeship toàn quốc" : "Freeship toàn quốc từ 500.000đ"}</li>
    </ul>
    <button type="button" className="vp-round-calc-send" onClick={() => onQuote(`Tem tròn ${price.sizeCm} cm`, quantityLabel, `Tạm tính theo bảng giá: ${vnd(estimate.total)} (${quantityLabel}, tròn ${price.sizeCm} cm).`)}>Gửi yêu cầu kèm giá này →</button>
    <small>Theo bảng giá combo 1.000 tem đang công bố. Giá cuối cùng xưởng xác nhận theo chất liệu và file; đặt nhiều có thể được giá tốt hơn.</small>
  </div>;
}
