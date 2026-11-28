import { verifyGoogleIdToken } from "./google";
import {
  CHECKIN, DEPOSIT, GOOGLE_CLIENT_ID, SESSION_DAYS, SHARE, TIER_LABEL, VIP,
  formatVnd, isValidDepositAmount, normalizePhone, vietQrUrl,
} from "./rules";
import {
  adjustWallet, checkIn, checkinState, createDepositRequest, createSession, decideDeposit, deleteSession,
  ensureSchema, expiringTiers, findVoucher, getMember, getSetting, listVouchers, markVoucherUsed,
  memberFromSession, pendingDeposits, programStats, putSetting, recordShareVisit, searchMembers,
  shareState, spendFromWallet, updatePhone, upsertGoogleMember, walletState, type Database, type Member,
} from "./store";

export type MembershipEnv = { DB?: unknown; GOOGLE_CLIENT_ID?: string };
type Bank = { bin: string; account: string; name: string; bankName: string };
type ProgramSettings = { bank: Bank; vipMaxDiscounts: string; freeshipRule: string; designRule: string; fastRule: string };

const EMPTY_SETTINGS: ProgramSettings = {
  bank: { bin: "", account: "", name: "", bankName: "" },
  vipMaxDiscounts: "",
  freeshipRule: "",
  designRule: "",
  fastRule: "",
};
const COOKIE = "vp_member";
const noStore = { "cache-control": "no-store" };

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { ...noStore, ...headers } });
}

function clientId(env: MembershipEnv): string {
  return (env.GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID || "").trim();
}

export function membershipDb(env: MembershipEnv): Database | null {
  const db = env.DB as Database | undefined;
  return db && typeof db.prepare === "function" ? db : null;
}

function readCookie(request: Request): string | null {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === COOKIE) return rest.join("=") || null;
  }
  return null;
}

function sessionCookie(request: Request, token: string, maxAge: number): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

/** Chặn gửi chéo trang: POST phải là JSON và (nếu có) Origin trùng tên miền. */
function sameOriginJson(request: Request): boolean {
  if (!(request.headers.get("content-type") || "").includes("application/json")) return false;
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}

async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function publicVoucher(v: Awaited<ReturnType<typeof listVouchers>>[number], now: number) {
  return {
    code: v.code,
    kind: v.kind,
    title: v.kind === "checkin" ? `Voucher ${formatVnd(v.value)}` : "Phiếu sticker tặng kèm",
    condition: `Đơn từ ${formatVnd(v.min_order)}`,
    expiresAt: v.expires_at,
    status: v.used_at ? "used" : v.expires_at <= now ? "expired" : "active",
  };
}

async function memberSummary(db: Database, member: Member, now: number) {
  const [checkin, share, vouchers, wallet, settings] = await Promise.all([
    checkinState(db, member.id, now),
    shareState(db, member.id, now),
    listVouchers(db, member.id),
    walletState(db, member.id, now),
    getSetting(db, "program", EMPTY_SETTINGS),
  ]);
  return {
    member: { email: member.email, name: member.name, picture: member.picture, phone: member.phone, refCode: member.ref_code },
    checkin,
    share,
    vouchers: vouchers.map((v) => publicVoucher(v, now)),
    wallet: {
      balance: wallet.balance,
      tier: wallet.tier,
      tierLabel: TIER_LABEL[wallet.tier],
      tierUntil: wallet.until,
      total30: wallet.total30,
      ledger: wallet.ledger.map((row) => ({ kind: row.kind, amount: row.amount, note: row.note, at: row.created_at })),
      pending: wallet.pending.map((p) => ({ amount: p.amount, transferCode: p.transfer_code, createdAt: p.created_at, qrUrl: settings.bank.account ? vietQrUrl(settings.bank, p.amount, p.transfer_code) : "" })),
    },
    program: publicProgram(settings),
  };
}

function publicProgram(settings: ProgramSettings) {
  return {
    checkin: CHECKIN,
    share: SHARE,
    vip: VIP,
    deposit: { min: DEPOSIT.min, max: DEPOSIT.max },
    vipMaxDiscounts: settings.vipMaxDiscounts,
    freeshipRule: settings.freeshipRule,
    designRule: settings.designRule,
    fastRule: settings.fastRule,
    depositOpen: Boolean(settings.bank.account && settings.bank.bin && settings.bank.name),
    bank: settings.bank.account ? { bankName: settings.bank.bankName, account: settings.bank.account, name: settings.bank.name } : null,
  };
}

function clientIp(request: Request): string {
  return request.headers.get("cf-connecting-ip") || request.headers.get("x-real-ip") || "";
}

/** /api/member/* — tài khoản khách. */
export async function handleMemberRequest(request: Request, env: MembershipEnv, now = Date.now(), fetcher: typeof fetch = fetch): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api\/member/, "") || "/";
  const db = membershipDb(env);
  const id = clientId(env);
  const enabled = Boolean(db && id);

  if (path === "/config" && request.method === "GET") {
    if (!db || !id) return json({ enabled: false, clientId: "" });
    await ensureSchema(db);
    return json({ enabled, clientId: id, program: publicProgram(await getSetting(db, "program", EMPTY_SETTINGS)) });
  }
  if (!db || !enabled) return json({ error: "Chương trình thành viên chưa mở." }, 503);
  await ensureSchema(db);

  if (request.method === "POST" && !sameOriginJson(request)) return json({ error: "Yêu cầu không hợp lệ." }, 403);

  if (path === "/login" && request.method === "POST") {
    const body = await readJson(request);
    const profile = await verifyGoogleIdToken(String(body.credential || ""), id, now, fetcher).catch(() => null);
    if (!profile) return json({ error: "Không xác minh được tài khoản Google." }, 401);
    const member = await upsertGoogleMember(db, profile, now);
    const token = await createSession(db, member.id, now);
    return json({ ok: true }, 200, { "set-cookie": sessionCookie(request, token, SESSION_DAYS * 86_400) });
  }

  if (path === "/share-visit" && request.method === "POST") {
    const body = await readJson(request);
    const refCode = String(body.code || "").trim().toUpperCase();
    if (!/^[A-Z0-9]{7}$/.test(refCode)) return json({ counted: false });
    const viewer = await memberFromSession(db, readCookie(request), now);
    const result = await recordShareVisit(db, { refCode, ip: clientIp(request), device: String(body.device || ""), viewerId: viewer?.id ?? null }, now);
    return json({ counted: result.counted });
  }

  const token = readCookie(request);
  if (path === "/logout" && request.method === "POST") {
    await deleteSession(db, token);
    return json({ ok: true }, 200, { "set-cookie": sessionCookie(request, "", 0) });
  }

  const member = await memberFromSession(db, token, now);
  if (!member) return json({ error: "Anh/chị cần đăng nhập." }, 401);

  if (path === "/me" && request.method === "GET") return json(await memberSummary(db, member, now));

  if (path === "/checkin" && request.method === "POST") {
    const result = await checkIn(db, member.id, now);
    return json({ added: result.added, voucher: result.voucher ? publicVoucher(result.voucher, now) : null, checkin: result.state });
  }

  if (path === "/profile" && request.method === "POST") {
    const phone = normalizePhone((await readJson(request)).phone);
    if (phone === null) return json({ error: "Số điện thoại chưa đúng." }, 400);
    await updatePhone(db, member.id, phone);
    return json({ ok: true, phone });
  }

  if (path === "/deposit" && request.method === "POST") {
    const body = await readJson(request);
    if (body.agree !== true) return json({ error: "Anh/chị cần đồng ý điều khoản nạp ví." }, 400);
    const amount = Number(body.amount);
    if (!isValidDepositAmount(amount)) return json({ error: `Số tiền nạp từ ${formatVnd(DEPOSIT.min)}, chẵn nghìn đồng.` }, 400);
    const settings = await getSetting(db, "program", EMPTY_SETTINGS);
    if (!settings.bank.account || !settings.bank.bin || !settings.bank.name) return json({ error: "Xưởng chưa mở nạp ví online. Anh/chị nhắn Zalo để được hướng dẫn." }, 503);
    const created = await createDepositRequest(db, member.id, amount, now);
    if (created === "too-many") return json({ error: "Anh/chị đang có yêu cầu nạp chờ xác nhận. Xưởng xác nhận xong mới tạo thêm được." }, 429);
    return json({ transferCode: created.transfer_code, amount, qrUrl: vietQrUrl(settings.bank, amount, created.transfer_code), bank: publicProgram(settings).bank });
  }

  return json({ error: "Không tìm thấy." }, 404);
}

function adminActor(request: Request): string {
  return (request.headers.get("cf-access-authenticated-user-email") || "admin").trim().toLowerCase().slice(0, 120);
}

function positiveInt(value: unknown): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n <= 100_000_000 ? n : null;
}

/** /api/admin/members/* — chỉ gọi sau khi worker đã kiểm tra quyền quản trị. */
export async function handleAdminMemberRequest(request: Request, env: MembershipEnv, now = Date.now()): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api\/admin\/members/, "") || "/";
  const db = membershipDb(env);
  if (!db) return json({ error: "Chưa gắn cơ sở dữ liệu D1 (binding DB)." }, 503);
  await ensureSchema(db);
  if (request.method === "POST" && !sameOriginJson(request)) return json({ error: "Yêu cầu không hợp lệ." }, 403);
  const actor = adminActor(request);

  if (path === "/" && request.method === "GET") {
    const members = await searchMembers(db, url.searchParams.get("q") || "");
    const rows = await Promise.all(members.map(async (m) => {
      const wallet = await walletState(db, m.id, now);
      return { ...m, balance: wallet.balance, tier: wallet.tier, tierLabel: TIER_LABEL[wallet.tier], tierUntil: wallet.until };
    }));
    return json({ members: rows, enabled: Boolean(clientId(env)) });
  }

  if (path === "/overview" && request.method === "GET") {
    const [stats, pending, expiring, settings] = await Promise.all([programStats(db, now), pendingDeposits(db), expiringTiers(db, now), getSetting(db, "program", EMPTY_SETTINGS)]);
    return json({
      stats,
      pending,
      expiring: expiring.map(({ member, tier }) => ({ id: member.id, email: member.email, name: member.name, phone: member.phone, tierLabel: TIER_LABEL[tier.tier], until: tier.until })),
      settings,
      googleReady: Boolean(clientId(env)),
    });
  }

  if (path === "/detail" && request.method === "GET") {
    const member = await getMember(db, url.searchParams.get("id") || "");
    if (!member) return json({ error: "Không tìm thấy thành viên." }, 404);
    const [vouchers, wallet, checkin, share] = await Promise.all([listVouchers(db, member.id), walletState(db, member.id, now), checkinState(db, member.id, now), shareState(db, member.id, now)]);
    return json({ member, vouchers, wallet: { ...wallet, tierLabel: TIER_LABEL[wallet.tier] }, checkin, share });
  }

  if (path === "/voucher" && request.method === "GET") {
    const voucher = await findVoucher(db, url.searchParams.get("code") || "");
    if (!voucher) return json({ error: "Không có mã này." }, 404);
    const member = await getMember(db, voucher.member_id);
    return json({ voucher, member });
  }

  if (path === "/voucher" && request.method === "POST") {
    const body = await readJson(request);
    const result = await markVoucherUsed(db, String(body.code || ""), actor, String(body.note || "").slice(0, 300), now);
    const messages = { ok: "Đã đánh dấu dùng.", missing: "Không có mã này.", used: "Mã đã dùng rồi.", expired: "Mã đã hết hạn." } as const;
    return json({ result, message: messages[result] }, result === "ok" ? 200 : 409);
  }

  if (path === "/deposit" && request.method === "POST") {
    const body = await readJson(request);
    const action = body.action === "confirm" ? "confirm" : body.action === "cancel" ? "cancel" : null;
    if (!action) return json({ error: "Thiếu thao tác." }, 400);
    const result = await decideDeposit(db, String(body.id || ""), action, actor, now);
    return json({ result }, result === "ok" ? 200 : 409);
  }

  if (path === "/spend" && request.method === "POST") {
    const body = await readJson(request);
    const amount = positiveInt(body.amount);
    const note = String(body.note || "").trim().slice(0, 300);
    if (!amount || !note) return json({ error: "Nhập số tiền và ghi chú đơn hàng." }, 400);
    const member = await getMember(db, String(body.memberId || ""));
    if (!member) return json({ error: "Không tìm thấy thành viên." }, 404);
    const result = await spendFromWallet(db, member.id, amount, note, actor, now);
    return json({ result, message: result === "ok" ? "Đã trừ ví." : "Số dư không đủ." }, result === "ok" ? 200 : 409);
  }

  if (path === "/adjust" && request.method === "POST") {
    const body = await readJson(request);
    const amount = Number(body.amount);
    const note = String(body.note || "").trim().slice(0, 300);
    if (!Number.isInteger(amount) || amount === 0 || Math.abs(amount) > 100_000_000 || !note) return json({ error: "Nhập số tiền điều chỉnh (âm hoặc dương) và lý do." }, 400);
    const member = await getMember(db, String(body.memberId || ""));
    if (!member) return json({ error: "Không tìm thấy thành viên." }, 404);
    const result = await adjustWallet(db, member.id, amount, note, actor, now);
    return json({ result, message: result === "ok" ? "Đã ghi điều chỉnh." : "Số dư sẽ bị âm." }, result === "ok" ? 200 : 409);
  }

  if (path === "/settings" && request.method === "POST") {
    const body = await readJson(request);
    const bankInput = (body.bank || {}) as Record<string, unknown>;
    const text = (value: unknown, max: number) => String(value || "").trim().slice(0, max);
    const settings: ProgramSettings = {
      bank: {
        bin: text(bankInput.bin, 12).replace(/\D/g, ""),
        account: text(bankInput.account, 32).replace(/[^0-9A-Za-z]/g, ""),
        name: text(bankInput.name, 80).toUpperCase(),
        bankName: text(bankInput.bankName, 80),
      },
      vipMaxDiscounts: text(body.vipMaxDiscounts, 4000),
      freeshipRule: text(body.freeshipRule, 300),
      designRule: text(body.designRule, 300),
      fastRule: text(body.fastRule, 300),
    };
    await putSetting(db, "program", settings);
    return json({ ok: true, settings });
  }

  return json({ error: "Không tìm thấy." }, 404);
}
