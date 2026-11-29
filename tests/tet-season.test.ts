import assert from "node:assert/strict";
import { test } from "node:test";
import { tetDeadlineState } from "../app/lib/tet-deadline";
import { estimateRoundLabels, parseRoundLabelPrices } from "../app/lib/round-label-prices";
import { isRetiredLegacyPath, resolveLegacyRedirect } from "../app/lib/legacy-redirects";
import { freeToolHealth, resetFreeToolHealthCache } from "../app/lib/free-tools-api";

const at = (iso: string) => Date.parse(iso);

test("hạn chót Tết: đếm ngày theo giờ Việt Nam, nghỉ từ 23 tháng Chạp (30/01/2027), ẩn sau mùng 1", () => {
  assert.deepEqual(tetDeadlineState(at("2026-11-01T10:00:00+07:00")), { phase: "hidden" });
  assert.deepEqual(tetDeadlineState(at("2027-01-29T23:59:00+07:00")), { phase: "open", daysLeft: 1 });
  assert.deepEqual(tetDeadlineState(at("2027-01-28T08:00:00+07:00")), { phase: "open", daysLeft: 2 });
  assert.deepEqual(tetDeadlineState(at("2027-01-29T17:30:00Z")), { phase: "closed" }); // 00:30 ngày 30/01 giờ VN
  assert.deepEqual(tetDeadlineState(at("2027-02-06T09:00:00+07:00")), { phase: "hidden" });
});

test("giá tem tròn đọc đúng từ dòng bảng giá, bỏ dòng lạ, tính tạm và ưu đãi", () => {
  const prices = parseRoundLabelPrices(["1.000 tem tròn 3 cm: 99.000đ", "1.000 tem tròn 5 cm: 229.000đ", "Ưu đãi abc", "1.000 tem tròn 3 cm: 1đ"]);
  assert.deepEqual(prices, [{ sizeCm: 3, perThousand: 99_000 }, { sizeCm: 5, perThousand: 229_000 }]);
  assert.deepEqual(estimateRoundLabels(prices[0], 1), { total: 99_000, quantity: 1000, freeDesign: false, freeShip: false });
  assert.deepEqual(estimateRoundLabels(prices[1], 3), { total: 687_000, quantity: 3000, freeDesign: true, freeShip: true });
});

test("đường dẫn WordPress cũ trả 410, trang thật và đường dẫn đã chuyển hướng thì không", () => {
  for (const path of ["/shop/page/2/", "/product/classic-wooden-chair/", "/wp-content/themes/woodmart", "/home/", "/comments/feed/", "/feed/"]) {
    assert.equal(isRetiredLegacyPath(new URL("https://vinprint.vn" + path)), true, path);
  }
  for (const path of ["/", "/san-pham/tem-giay", "/products", "/blog/tem-uv-dtf-la-gi", "/nganh/tem-nhan-tet", "/homepage"]) {
    assert.equal(isRetiredLegacyPath(new URL("https://vinprint.vn" + path)), false, path);
  }
  const mapped = new URL("https://vinprint.vn/product/sticker-trang-tri-pvc-chong-nuoc-sieu-ben-boc-khong-de-lai-keo-1000-mau-hot-trend-doc-la");
  assert.ok(resolveLegacyRedirect(mapped));
});

test("trạng thái công cụ: máy xử lý tắt hoặc lỗi 5xx thì báo bảo trì, có lưu tạm 60 giây", async () => {
  resetFreeToolHealthCache();
  let calls = 0;
  const down = (async () => { calls += 1; throw new Error("tunnel"); }) as unknown as typeof fetch;
  assert.equal(await freeToolHealth({ partnerKey: "k", fetchImpl: down }, 1_000), false);
  assert.equal(await freeToolHealth({ partnerKey: "k", fetchImpl: down }, 30_000), false);
  assert.equal(calls, 1);
  const up = (async () => new Response(null, { status: 200 })) as unknown as typeof fetch;
  assert.equal(await freeToolHealth({ partnerKey: "k", fetchImpl: up }, 70_000), true);
  resetFreeToolHealthCache();
  const tunnelError = (async () => new Response(null, { status: 530 })) as unknown as typeof fetch;
  assert.equal(await freeToolHealth({ partnerKey: "k", fetchImpl: tunnelError }, 1), false);
  resetFreeToolHealthCache();
  assert.equal(await freeToolHealth({}, 1), false);
});
