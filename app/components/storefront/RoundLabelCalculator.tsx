"use client";
import { useState } from "react";
import { estimateRoundLabels, roundLabelQuote, ROUND_LABEL_MATERIALS, vnd, type RoundLabelMaterialId, type RoundLabelPrice } from "../../lib/round-label-prices";

/** Tính nhanh giá combo tem tròn theo bảng giá đang công bố, rồi mở form báo giá kèm con số. */
export default function RoundLabelCalculator({ prices, onQuote }: { prices: RoundLabelPrice[]; onQuote: (product: string, quantity: string, note: string, material: string) => void }) {
  const [size, setSize] = useState(prices[Math.min(2, prices.length - 1)]?.sizeCm ?? 0);
  const [thousands, setThousands] = useState(1);
  const [materialId,setMaterialId]=useState<RoundLabelMaterialId>("paper");
  const material=ROUND_LABEL_MATERIALS.find(m=>m.id===materialId)!;
  const price = prices.find((p) => p.sizeCm === size) ?? prices[0];
  if (!price) return null;
  const estimate = estimateRoundLabels(price, thousands);
  const quote=roundLabelQuote(price,thousands,materialId);
  const quantityLabel = new Intl.NumberFormat("vi-VN").format(estimate.quantity) + " tem";
  return <div className="vp-round-calc" data-round-calculator>
    <h3>Tính nhanh giá tem tròn</h3>
    <label className="vp-round-calc-material">Chất liệu tem<select value={materialId} onChange={e=>setMaterialId(e.target.value as RoundLabelMaterialId)}>{ROUND_LABEL_MATERIALS.map(m=><option key={m.id} value={m.id}>{m.label}</option>)}</select></label>
    <p className="vp-round-calc-hint">{material.hint}</p>
    <div className="vp-round-calc-size"><span>Đường kính</span><div className="vp-round-calc-row" role="group" aria-label="Chọn đường kính">
      {prices.map((p) => <button type="button" key={p.sizeCm} aria-pressed={p.sizeCm === price.sizeCm} onClick={() => setSize(p.sizeCm)}>{p.sizeCm} cm</button>)}
    </div></div>
    <label className="vp-round-calc-qty">Số lượng
      <span>
        <button type="button" aria-label="Bớt 1.000 tem" onClick={() => setThousands((n) => Math.max(1, n - 1))} disabled={thousands <= 1}>−</button>
        <output aria-live="polite">{quantityLabel}</output>
        <button type="button" aria-label="Thêm 1.000 tem" onClick={() => setThousands((n) => Math.min(50, n + 1))} disabled={thousands >= 50}>+</button>
      </span>
    </label>
    <p className="vp-round-calc-total" aria-live="polite">{quote.total!==null?<><strong>{vnd(quote.total)}</strong><span>Tạm tính · decal giấy</span></>:<span className="vp-round-calc-advice">Xưởng báo giá theo chất liệu này</span>}</p>
    {material.priced&&<ul className="vp-round-calc-perks">
      <li className={estimate.freeDesign ? "on" : ""}>{estimate.freeDesign ? "✓ Miễn phí thiết kế" : "Miễn phí thiết kế từ 200.000đ"}</li>
      <li className={estimate.freeShip ? "on" : ""}>{estimate.freeShip ? "✓ Freeship toàn quốc" : "Freeship toàn quốc từ 500.000đ"}</li>
    </ul>}
    <button type="button" className="vp-round-calc-send" onClick={() => onQuote(quote.product,quote.quantity,quote.note,quote.material)}>{material.priced?"Gửi yêu cầu kèm giá này":"Nhận báo giá chất liệu này"} →</button>
    <small>Giá hiển thị áp dụng cho decal giấy theo combo 1.000 tem đang công bố. Giá cuối cùng xưởng xác nhận theo chất liệu và file; đặt nhiều có thể được giá tốt hơn.</small>
  </div>;
}
