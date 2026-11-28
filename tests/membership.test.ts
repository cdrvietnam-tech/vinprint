import assert from "node:assert/strict";
import { test } from "node:test";
import { DatabaseSync } from "node:sqlite";
import { handleAdminMemberRequest, handleMemberRequest } from "../app/lib/membership/api";
import { resetGoogleKeyCache } from "../app/lib/membership/google";
import { computeTier, DAY_MS, vnDay } from "../app/lib/membership/rules";
import type { Database, Statement } from "../app/lib/membership/store";

// Giả lập Cloudflare D1 bằng SQLite có sẵn trong Node để chạy đúng câu SQL thật.
function fakeD1(): Database {
  const sqlite = new DatabaseSync(":memory:");
  const statement = (sql: string, values: unknown[] = []): Statement => ({
    bind: (...next: unknown[]) => statement(sql, next),
    first: async <T,>() => (sqlite.prepare(sql).get(...(values as never[])) as T) ?? null,
    all: async <T,>() => ({ results: sqlite.prepare(sql).all(...(values as never[])) as T[] }),
    run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...(values as never[])).changes) } }),
  });
  return {
    prepare: (sql) => statement(sql),
    batch: async (statements) => {
      sqlite.exec("BEGIN");
      try {
        const out = [];
        for (const s of statements) out.push(await s.run());
        sqlite.exec("COMMIT");
        return out;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    },
  };
}

const CLIENT_ID = "test-client.apps.googleusercontent.com";
const ORIGIN = "https://vinprint.vn";

async function googleSigner() {
  const pair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
  const jwk = { ...(await crypto.subtle.exportKey("jwk", pair.publicKey)), kid: "k1", alg: "RS256", use: "sig" };
  const b64 = (data: string | ArrayBuffer) => Buffer.from(typeof data === "string" ? data : new Uint8Array(data)).toString("base64url");
  const sign = async (claims: Record<string, unknown>) => {
    const head = b64(JSON.stringify({ alg: "RS256", kid: "k1", typ: "JWT" }));
    const body = b64(JSON.stringify(claims));
    const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(`${head}.${body}`));
    return `${head}.${body}.${b64(signature)}`;
  };
  const fetcher = (async () => Response.json({ keys: [jwk] })) as unknown as typeof fetch;
  return { sign, fetcher };
}

function post(path: string, body: unknown, cookie?: string, extra: Record<string, string> = {}) {
  return new Request(`${ORIGIN}${path}`, { method: "POST", headers: { "content-type": "application/json", origin: ORIGIN, ...(cookie ? { cookie } : {}), ...extra }, body: JSON.stringify(body) });
}
function get(path: string, cookie?: string) {
  return new Request(`${ORIGIN}${path}`, { headers: cookie ? { cookie } : {} });
}

async function login(env: { DB: Database; GOOGLE_CLIENT_ID: string }, now: number, sub = "g-1", email = "khach@example.com") {
  resetGoogleKeyCache();
  const { sign, fetcher } = await googleSigner();
  const credential = await sign({ iss: "https://accounts.google.com", aud: CLIENT_ID, sub, email, email_verified: true, name: "Khách", exp: Math.floor(now / 1000) + 600, iat: Math.floor(now / 1000) });
  const response = await handleMemberRequest(post("/api/member/login", { credential }), env, now, fetcher);
  assert.equal(response.status, 200);
  const cookie = (response.headers.get("set-cookie") || "").split(";")[0];
  assert.match(cookie, /^vp_member=[a-f0-9]{64}$/);
  return cookie;
}

const NOON = Date.parse("2026-12-01T05:00:00Z");

test("chưa có D1 hoặc Client ID thì chương trình tắt, không lỗi", async () => {
  const off = await handleMemberRequest(get("/api/member/config"), {});
  assert.deepEqual(await off.json(), { enabled: false, clientId: "" });
  const me = await handleMemberRequest(get("/api/member/me"), {});
  assert.equal(me.status, 503);
});

test("đăng nhập Google: chữ ký giả, sai Client ID hoặc email chưa xác minh đều bị từ chối", async () => {
  const env = { DB: fakeD1(), GOOGLE_CLIENT_ID: CLIENT_ID };
  resetGoogleKeyCache();
  const { sign, fetcher } = await googleSigner();
  const base = { iss: "accounts.google.com", sub: "x", email: "a@b.vn", exp: Math.floor(NOON / 1000) + 60 };
  for (const claims of [{ ...base, aud: "khac", email_verified: true }, { ...base, aud: CLIENT_ID, email_verified: false }, { ...base, aud: CLIENT_ID, email_verified: true, exp: 1 }]) {
    const response = await handleMemberRequest(post("/api/member/login", { credential: await sign(claims) }), env, NOON, fetcher);
    assert.equal(response.status, 401);
  }
  const forged = (await sign({ ...base, aud: CLIENT_ID, email_verified: true })).replace(/\.[^.]+$/, ".AAAA");
  assert.equal((await handleMemberRequest(post("/api/member/login", { credential: forged }), env, NOON, fetcher)).status, 401);
});

test("POST từ trang khác bị chặn", async () => {
  const env = { DB: fakeD1(), GOOGLE_CLIENT_ID: CLIENT_ID };
  const response = await handleMemberRequest(post("/api/member/checkin", {}, undefined, { origin: "https://evil.example" }), env, NOON);
  assert.equal(response.status, 403);
});

test("điểm danh 7 ngày trong 10 ngày nhận voucher 20k, mỗi ngày chỉ 1 dấu, tối đa 2 voucher/tháng", async () => {
  const env = { DB: fakeD1(), GOOGLE_CLIENT_ID: CLIENT_ID };
  const cookie = await login(env, NOON);
  let voucher = null;
  for (let day = 0; day < 7; day += 1) {
    const at = NOON + day * DAY_MS;
    const first = await (await handleMemberRequest(post("/api/member/checkin", {}, cookie), env, at)).json() as { added: boolean; voucher: { code: string; title: string } | null };
    const again = await (await handleMemberRequest(post("/api/member/checkin", {}, cookie), env, at + 3_600_000)).json() as { added: boolean };
    assert.equal(first.added, true);
    assert.equal(again.added, false);
    if (day < 6) assert.equal(first.voucher, null);
    else voucher = first.voucher;
  }
  assert.ok(voucher);
  assert.match(voucher.code, /^VP20-[A-Z2-9]{6}$/);
  assert.equal(voucher.title, "Voucher 20.000đ");

  // Vòng thứ hai trong cùng tháng vẫn được; vòng thứ ba bị chặn bởi trần 2 voucher/tháng.
  let issued = 1;
  for (let day = 7; day < 21; day += 1) {
    const body = await (await handleMemberRequest(post("/api/member/checkin", {}, cookie), env, NOON + day * DAY_MS)).json() as { voucher: unknown };
    if (body.voucher) issued += 1;
  }
  assert.equal(issued, 2);
});

test("dấu điểm danh quá 10 ngày không được tính", async () => {
  const env = { DB: fakeD1(), GOOGLE_CLIENT_ID: CLIENT_ID };
  const cookie = await login(env, NOON);
  const days = [0, 1, 2, 10, 11, 12, 13];
  type CheckinBody = { voucher: unknown; checkin: { stamps: number } };
  let last: CheckinBody | null = null;
  for (const d of days) last = await (await handleMemberRequest(post("/api/member/checkin", {}, cookie), env, NOON + d * DAY_MS)).json() as CheckinBody;
  assert.equal(last?.voucher, null);
  assert.equal(last?.checkin.stamps, 4);
});

test("chia sẻ: 5 IP và thiết bị khác nhau thì nhận phiếu sticker; chủ link và người trùng không tính", async () => {
  const env = { DB: fakeD1(), GOOGLE_CLIENT_ID: CLIENT_ID };
  const owner = await login(env, NOON, "owner", "chu@example.com");
  const me = await (await handleMemberRequest(get("/api/member/me", owner), env, NOON)).json() as { member: { refCode: string } };
  const code = me.member.refCode;
  const visit = (ip: string, device: string, cookie?: string) =>
    handleMemberRequest(post("/api/member/share-visit", { code, device }, cookie, { "cf-connecting-ip": ip }), env, NOON).then((r) => r.json() as Promise<{ counted: boolean }>);

  assert.equal((await visit("1.1.1.1", "device-owner-01", owner)).counted, false);
  assert.equal((await visit("2.2.2.2", "device-aaaaaaaa")).counted, true);
  assert.equal((await visit("2.2.2.2", "device-bbbbbbbb")).counted, false);
  assert.equal((await visit("3.3.3.3", "device-aaaaaaaa")).counted, false);
  for (const n of [4, 5, 6, 7]) assert.equal((await visit(`${n}.${n}.${n}.${n}`, `device-${n}${n}${n}${n}${n}${n}${n}${n}`)).counted, true);

  const after = await (await handleMemberRequest(get("/api/member/me", owner), env, NOON)).json() as { vouchers: Array<{ kind: string; condition: string }>; share: { count: number; cooldownUntil: number | null } };
  const sticker = after.vouchers.find((v) => v.kind === "sticker");
  assert.ok(sticker);
  assert.equal(sticker.condition, "Đơn từ 200.000đ");
  assert.equal(after.share.count, 0);
  assert.ok(after.share.cooldownUntil);
});

test("hạng VIP theo tổng nạp 30 ngày; số dư không mất khi hết hạng", () => {
  const now = NOON;
  assert.equal(computeTier([{ amount: 400_000, at: now - DAY_MS }], now).tier, "member");
  const vip = computeTier([{ amount: 500_000, at: now - 5 * DAY_MS }], now);
  assert.equal(vip.tier, "vip");
  assert.equal(vip.until, now + 25 * DAY_MS);
  const max = computeTier([{ amount: 500_000, at: now - 20 * DAY_MS }, { amount: 500_000, at: now - 2 * DAY_MS }], now);
  assert.equal(max.tier, "vipmax");
  assert.equal(max.until, now + 10 * DAY_MS);
  assert.equal(computeTier([{ amount: 2_000_000, at: now - 31 * DAY_MS }], now).tier, "member");
  assert.equal(vnDay(Date.parse("2026-12-01T18:00:00Z")), "2026-12-02");
});

test("nạp ví: cần đồng ý điều khoản, quản trị xác nhận một lần, trừ ví không vượt số dư, sổ chỉ ghi thêm", async () => {
  const env = { DB: fakeD1(), GOOGLE_CLIENT_ID: CLIENT_ID };
  const cookie = await login(env, NOON);
  const admin = (path: string, body: unknown) => handleAdminMemberRequest(post(path, body), env, NOON);

  const closed = await handleMemberRequest(post("/api/member/deposit", { amount: 500_000, agree: true }, cookie), env, NOON);
  assert.equal(closed.status, 503);
  assert.equal((await admin("/api/admin/members/settings", { bank: { bin: "970436", account: "0123456789", name: "Nguyen Van A", bankName: "Vietcombank" } })).status, 200);

  assert.equal((await handleMemberRequest(post("/api/member/deposit", { amount: 500_000 }, cookie), env, NOON)).status, 400);
  assert.equal((await handleMemberRequest(post("/api/member/deposit", { amount: 50_500, agree: true }, cookie), env, NOON)).status, 400);
  const deposit = await (await handleMemberRequest(post("/api/member/deposit", { amount: 1_000_000, agree: true }, cookie), env, NOON)).json() as { transferCode: string; qrUrl: string };
  assert.match(deposit.transferCode, /^VP[A-Z2-9]{6}$/);
  assert.match(deposit.qrUrl, /^https:\/\/img\.vietqr\.io\/image\/970436-0123456789-compact2\.png\?amount=1000000&addInfo=VP/);

  const overview = await (await handleAdminMemberRequest(get("/api/admin/members/overview"), env, NOON)).json() as { pending: Array<{ id: string; member_id: string }> };
  const { id, member_id: memberId } = overview.pending[0];
  assert.equal((await admin("/api/admin/members/deposit", { id, action: "confirm" })).status, 200);
  assert.equal((await admin("/api/admin/members/deposit", { id, action: "confirm" })).status, 409);

  let me = await (await handleMemberRequest(get("/api/member/me", cookie), env, NOON)).json() as { wallet: { balance: number; tier: string } };
  assert.equal(me.wallet.balance, 1_000_000);
  assert.equal(me.wallet.tier, "vipmax");

  assert.equal((await admin("/api/admin/members/spend", { memberId, amount: 1_200_000, note: "Đơn 01" })).status, 409);
  assert.equal((await admin("/api/admin/members/spend", { memberId, amount: 300_000, note: "Đơn 01" })).status, 200);
  assert.equal((await admin("/api/admin/members/adjust", { memberId, amount: -800_000, note: "thử âm" })).status, 409);

  // 40 ngày sau: hết hạng nhưng số dư vẫn còn.
  me = await (await handleMemberRequest(get("/api/member/me", cookie), env, NOON + 40 * DAY_MS)).json() as typeof me;
  assert.equal(me.wallet.tier, "member");
  assert.equal(me.wallet.balance, 700_000);
});

test("quản trị đánh dấu voucher đã dùng một lần; mã hết hạn không dùng được", async () => {
  const env = { DB: fakeD1(), GOOGLE_CLIENT_ID: CLIENT_ID };
  const cookie = await login(env, NOON);
  let code = "";
  for (let day = 0; day < 7; day += 1) {
    const body = await (await handleMemberRequest(post("/api/member/checkin", {}, cookie), env, NOON + day * DAY_MS)).json() as { voucher: { code: string } | null };
    if (body.voucher) code = body.voucher.code;
  }
  const use = (at: number) => handleAdminMemberRequest(post("/api/admin/members/voucher", { code, note: "Đơn Zalo" }), env, at);
  assert.equal((await use(NOON + 40 * DAY_MS)).status, 409);
  assert.equal((await use(NOON + 7 * DAY_MS)).status, 200);
  assert.equal((await use(NOON + 7 * DAY_MS)).status, 409);
});
