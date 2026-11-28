import {
  CHECKIN, DAY_MS, DEPOSIT, SESSION_DAYS, SHARE,
  addDays, computeTier, randomCode, vnDay, vnMonthStart, type TierState,
} from "./rules";

// Truy cập dữ liệu thành viên trên Cloudflare D1. Tiền chỉ đi qua vp_ledger, chỉ ghi thêm:
// không có lệnh sửa hay xóa dòng sổ; sai thì ghi một dòng điều chỉnh.

export type Statement = {
  bind(...values: unknown[]): Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
};
export type Database = {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<Array<{ meta: { changes: number } }>>;
};

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS vp_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS vp_members (id TEXT PRIMARY KEY, google_sub TEXT NOT NULL UNIQUE, email TEXT NOT NULL, name TEXT NOT NULL DEFAULT '', picture TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', ref_code TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL, last_login_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS vp_sessions (token_hash TEXT PRIMARY KEY, member_id TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS vp_checkins (member_id TEXT NOT NULL, day TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (member_id, day))`,
  `CREATE TABLE IF NOT EXISTS vp_share_visits (ref_member_id TEXT NOT NULL, visitor_key TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (ref_member_id, visitor_key))`,
  `CREATE TABLE IF NOT EXISTS vp_vouchers (code TEXT PRIMARY KEY, member_id TEXT NOT NULL, kind TEXT NOT NULL, value INTEGER NOT NULL, min_order INTEGER NOT NULL, issued_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, used_at INTEGER, used_by TEXT, used_note TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS vp_deposit_requests (id TEXT PRIMARY KEY, member_id TEXT NOT NULL, amount INTEGER NOT NULL, transfer_code TEXT NOT NULL UNIQUE, status TEXT NOT NULL, agreed_at INTEGER NOT NULL, created_at INTEGER NOT NULL, decided_at INTEGER, decided_by TEXT)`,
  `CREATE TABLE IF NOT EXISTS vp_ledger (id INTEGER PRIMARY KEY AUTOINCREMENT, member_id TEXT NOT NULL, kind TEXT NOT NULL, amount INTEGER NOT NULL, ref TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', actor TEXT NOT NULL, created_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS vp_vouchers_member ON vp_vouchers (member_id, issued_at)`,
  `CREATE INDEX IF NOT EXISTS vp_ledger_member ON vp_ledger (member_id, created_at)`,
  `CREATE INDEX IF NOT EXISTS vp_deposit_member ON vp_deposit_requests (member_id, status)`,
  `CREATE INDEX IF NOT EXISTS vp_sessions_member ON vp_sessions (member_id)`,
];

const readySchemas = new WeakSet<object>();
/** Tạo bảng nếu chưa có (lần đầu mỗi isolate). Không cần chạy migration tay trên D1. */
export async function ensureSchema(db: Database): Promise<void> {
  if (readySchemas.has(db)) return;
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)));
  readySchemas.add(db);
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function getSetting<T>(db: Database, key: string, fallback: T): Promise<T> {
  const row = await db.prepare("SELECT value FROM vp_settings WHERE key = ?").bind(key).first<{ value: string }>();
  if (!row) return fallback;
  try { return JSON.parse(row.value) as T; } catch { return fallback; }
}
export async function putSetting(db: Database, key: string, value: unknown): Promise<void> {
  await db.prepare("INSERT INTO vp_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(key, JSON.stringify(value)).run();
}

/** Muối băm IP và thiết bị, tạo ngẫu nhiên một lần và giữ trong D1 (không cần khóa bí mật riêng). */
async function hashSalt(db: Database): Promise<string> {
  const existing = await getSetting<string | null>(db, "visitor_salt", null);
  if (existing) return existing;
  const salt = randomToken();
  await db.prepare("INSERT OR IGNORE INTO vp_settings (key, value) VALUES ('visitor_salt', ?)").bind(JSON.stringify(salt)).run();
  return (await getSetting<string | null>(db, "visitor_salt", null)) ?? salt;
}

export type Member = { id: string; email: string; name: string; picture: string; phone: string; ref_code: string; created_at: number };
const MEMBER_COLUMNS = "id, email, name, picture, phone, ref_code, created_at";

export async function upsertGoogleMember(db: Database, profile: { sub: string; email: string; name: string; picture: string }, now: number): Promise<Member> {
  const existing = await db.prepare(`SELECT ${MEMBER_COLUMNS} FROM vp_members WHERE google_sub = ?`).bind(profile.sub).first<Member>();
  if (existing) {
    await db.prepare("UPDATE vp_members SET email = ?, name = ?, picture = ?, last_login_at = ? WHERE id = ?").bind(profile.email, profile.name, profile.picture, now, existing.id).run();
    return { ...existing, email: profile.email, name: profile.name, picture: profile.picture };
  }
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const id = crypto.randomUUID();
    const refCode = randomCode(7);
    try {
      await db.prepare("INSERT INTO vp_members (id, google_sub, email, name, picture, ref_code, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
        .bind(id, profile.sub, profile.email, profile.name, profile.picture, refCode, now, now).run();
      return { id, email: profile.email, name: profile.name, picture: profile.picture, phone: "", ref_code: refCode, created_at: now };
    } catch (error) {
      const again = await db.prepare(`SELECT ${MEMBER_COLUMNS} FROM vp_members WHERE google_sub = ?`).bind(profile.sub).first<Member>();
      if (again) return again;
      if (attempt === 4) throw error;
    }
  }
  throw new Error("Không tạo được thành viên");
}

export async function createSession(db: Database, memberId: string, now: number): Promise<string> {
  const token = randomToken();
  await db.batch([
    db.prepare("DELETE FROM vp_sessions WHERE member_id = ? AND expires_at < ?").bind(memberId, now),
    db.prepare("INSERT INTO vp_sessions (token_hash, member_id, created_at, expires_at) VALUES (?, ?, ?, ?)").bind(await sha256Hex(token), memberId, now, now + SESSION_DAYS * DAY_MS),
  ]);
  return token;
}

export async function memberFromSession(db: Database, token: string | null, now: number): Promise<Member | null> {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  return db.prepare(`SELECT m.id, m.email, m.name, m.picture, m.phone, m.ref_code, m.created_at FROM vp_sessions s JOIN vp_members m ON m.id = s.member_id WHERE s.token_hash = ? AND s.expires_at > ?`)
    .bind(await sha256Hex(token), now).first<Member>();
}

export async function deleteSession(db: Database, token: string | null): Promise<void> {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return;
  await db.prepare("DELETE FROM vp_sessions WHERE token_hash = ?").bind(await sha256Hex(token)).run();
}

export async function updatePhone(db: Database, memberId: string, phone: string): Promise<void> {
  await db.prepare("UPDATE vp_members SET phone = ? WHERE id = ?").bind(phone, memberId).run();
}

export type Voucher = { code: string; member_id: string; kind: "checkin" | "sticker"; value: number; min_order: number; issued_at: number; expires_at: number; used_at: number | null; used_by: string | null; used_note: string };

async function issueVoucher(db: Database, memberId: string, kind: Voucher["kind"], now: number): Promise<Voucher> {
  const spec = kind === "checkin"
    ? { prefix: "VP20", value: CHECKIN.value, minOrder: CHECKIN.minOrder, days: CHECKIN.validDays }
    : { prefix: "STK", value: 0, minOrder: SHARE.minOrder, days: SHARE.validDays };
  const voucher: Voucher = { code: `${spec.prefix}-${randomCode(6)}`, member_id: memberId, kind, value: spec.value, min_order: spec.minOrder, issued_at: now, expires_at: now + spec.days * DAY_MS, used_at: null, used_by: null, used_note: "" };
  await db.prepare("INSERT INTO vp_vouchers (code, member_id, kind, value, min_order, issued_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(voucher.code, memberId, kind, voucher.value, voucher.min_order, now, voucher.expires_at).run();
  return voucher;
}

async function lastVoucherAt(db: Database, memberId: string, kind: Voucher["kind"]): Promise<number> {
  const row = await db.prepare("SELECT MAX(issued_at) AS at FROM vp_vouchers WHERE member_id = ? AND kind = ?").bind(memberId, kind).first<{ at: number | null }>();
  return row?.at ?? 0;
}

export type CheckinState = { stamps: number; target: number; checkedToday: boolean; windowStart: string; monthlyIssued: number; monthlyCap: number };

/** Số dấu hợp lệ: trong 10 ngày gần nhất và sau lần nhận voucher điểm danh trước. */
export async function checkinState(db: Database, memberId: string, now: number): Promise<CheckinState> {
  const today = vnDay(now);
  const windowStart = addDays(today, -(CHECKIN.windowDays - 1));
  const lastReward = await lastVoucherAt(db, memberId, "checkin");
  const afterDay = lastReward ? vnDay(lastReward) : "0000-00-00";
  const from = windowStart > afterDay ? windowStart : addDays(afterDay, 1);
  const stamps = await db.prepare("SELECT COUNT(*) AS n FROM vp_checkins WHERE member_id = ? AND day >= ?").bind(memberId, from).first<{ n: number }>();
  const todayRow = await db.prepare("SELECT 1 AS ok FROM vp_checkins WHERE member_id = ? AND day = ?").bind(memberId, today).first();
  const monthly = await db.prepare("SELECT COUNT(*) AS n FROM vp_vouchers WHERE member_id = ? AND kind = 'checkin' AND issued_at >= ?").bind(memberId, vnMonthStart(now)).first<{ n: number }>();
  return { stamps: stamps?.n ?? 0, target: CHECKIN.target, checkedToday: Boolean(todayRow), windowStart: from, monthlyIssued: monthly?.n ?? 0, monthlyCap: CHECKIN.monthlyCap };
}

export async function checkIn(db: Database, memberId: string, now: number): Promise<{ added: boolean; voucher: Voucher | null; state: CheckinState }> {
  const result = await db.prepare("INSERT OR IGNORE INTO vp_checkins (member_id, day, created_at) VALUES (?, ?, ?)").bind(memberId, vnDay(now), now).run();
  const added = result.meta.changes > 0;
  let state = await checkinState(db, memberId, now);
  let voucher: Voucher | null = null;
  if (added && state.stamps >= CHECKIN.target && state.monthlyIssued < CHECKIN.monthlyCap) {
    voucher = await issueVoucher(db, memberId, "checkin", now);
    state = await checkinState(db, memberId, now);
  }
  return { added, voucher, state };
}

export type ShareState = { count: number; target: number; cooldownUntil: number | null };

export async function shareState(db: Database, memberId: string, now: number): Promise<ShareState> {
  const last = await lastVoucherAt(db, memberId, "sticker");
  const row = await db.prepare("SELECT COUNT(*) AS n FROM vp_share_visits WHERE ref_member_id = ? AND visitor_key LIKE 'ip:%' AND created_at > ?").bind(memberId, last).first<{ n: number }>();
  const cooldownUntil = last && last + SHARE.cooldownDays * DAY_MS > now ? last + SHARE.cooldownDays * DAY_MS : null;
  return { count: Math.min(row?.n ?? 0, SHARE.target), target: SHARE.target, cooldownUntil };
}

/** Một lượt hợp lệ: IP và thiết bị đều chưa từng tính cho link này, và không phải chủ link. */
export async function recordShareVisit(db: Database, input: { refCode: string; ip: string; device: string; viewerId: string | null }, now: number): Promise<{ counted: boolean; voucher: Voucher | null }> {
  const owner = await db.prepare("SELECT id FROM vp_members WHERE ref_code = ?").bind(input.refCode).first<{ id: string }>();
  if (!owner || owner.id === input.viewerId || !input.ip || !/^[a-zA-Z0-9-]{8,64}$/.test(input.device)) return { counted: false, voucher: null };
  const salt = await hashSalt(db);
  const ipKey = `ip:${await sha256Hex(`${salt}|ip|${input.ip}`)}`;
  const deviceKey = `dev:${await sha256Hex(`${salt}|dev|${input.device}`)}`;
  const seen = await db.prepare("SELECT 1 AS ok FROM vp_share_visits WHERE ref_member_id = ? AND visitor_key IN (?, ?)").bind(owner.id, ipKey, deviceKey).first();
  if (seen) return { counted: false, voucher: null };
  const results = await db.batch([
    db.prepare("INSERT OR IGNORE INTO vp_share_visits (ref_member_id, visitor_key, created_at) VALUES (?, ?, ?)").bind(owner.id, ipKey, now),
    db.prepare("INSERT OR IGNORE INTO vp_share_visits (ref_member_id, visitor_key, created_at) VALUES (?, ?, ?)").bind(owner.id, deviceKey, now),
  ]);
  if (results[0].meta.changes === 0) return { counted: false, voucher: null };
  const state = await shareState(db, owner.id, now);
  if (state.count >= SHARE.target && state.cooldownUntil === null) {
    return { counted: true, voucher: await issueVoucher(db, owner.id, "sticker", now) };
  }
  return { counted: true, voucher: null };
}

export async function listVouchers(db: Database, memberId: string): Promise<Voucher[]> {
  const rows = await db.prepare("SELECT * FROM vp_vouchers WHERE member_id = ? ORDER BY issued_at DESC LIMIT 50").bind(memberId).all<Voucher>();
  return rows.results;
}

export async function findVoucher(db: Database, code: string): Promise<Voucher | null> {
  return db.prepare("SELECT * FROM vp_vouchers WHERE code = ?").bind(code.trim().toUpperCase()).first<Voucher>();
}

export async function markVoucherUsed(db: Database, code: string, actor: string, note: string, now: number): Promise<"ok" | "missing" | "used" | "expired"> {
  const voucher = await findVoucher(db, code);
  if (!voucher) return "missing";
  if (voucher.used_at) return "used";
  if (voucher.expires_at <= now) return "expired";
  const result = await db.prepare("UPDATE vp_vouchers SET used_at = ?, used_by = ?, used_note = ? WHERE code = ? AND used_at IS NULL").bind(now, actor, note, voucher.code).run();
  return result.meta.changes === 1 ? "ok" : "used";
}

export type LedgerRow = { id: number; member_id: string; kind: "deposit" | "spend" | "adjust"; amount: number; ref: string; note: string; actor: string; created_at: number };
export type DepositRequest = { id: string; member_id: string; amount: number; transfer_code: string; status: "pending" | "confirmed" | "cancelled"; agreed_at: number; created_at: number; decided_at: number | null; decided_by: string | null };
export type WalletState = TierState & { balance: number; ledger: LedgerRow[]; pending: DepositRequest[] };

export async function walletState(db: Database, memberId: string, now: number): Promise<WalletState> {
  const balance = await db.prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM vp_ledger WHERE member_id = ?").bind(memberId).first<{ total: number }>();
  const deposits = await db.prepare("SELECT amount, created_at AS at FROM vp_ledger WHERE member_id = ? AND kind = 'deposit' AND created_at > ?").bind(memberId, now - 40 * DAY_MS).all<{ amount: number; at: number }>();
  const ledger = await db.prepare("SELECT * FROM vp_ledger WHERE member_id = ? ORDER BY id DESC LIMIT 30").bind(memberId).all<LedgerRow>();
  const pending = await db.prepare("SELECT * FROM vp_deposit_requests WHERE member_id = ? AND status = 'pending' ORDER BY created_at DESC").bind(memberId).all<DepositRequest>();
  return { ...computeTier(deposits.results, now), balance: balance?.total ?? 0, ledger: ledger.results, pending: pending.results };
}

export async function createDepositRequest(db: Database, memberId: string, amount: number, now: number): Promise<DepositRequest | "too-many"> {
  const pending = await db.prepare("SELECT COUNT(*) AS n FROM vp_deposit_requests WHERE member_id = ? AND status = 'pending'").bind(memberId).first<{ n: number }>();
  if ((pending?.n ?? 0) >= DEPOSIT.maxPending) return "too-many";
  const request: DepositRequest = { id: crypto.randomUUID(), member_id: memberId, amount, transfer_code: `VP${randomCode(6)}`, status: "pending", agreed_at: now, created_at: now, decided_at: null, decided_by: null };
  await db.prepare("INSERT INTO vp_deposit_requests (id, member_id, amount, transfer_code, status, agreed_at, created_at) VALUES (?, ?, ?, ?, 'pending', ?, ?)")
    .bind(request.id, memberId, amount, request.transfer_code, now, now).run();
  return request;
}

/** Xác nhận nạp: đổi trạng thái và ghi sổ trong cùng một giao dịch; bấm hai lần không cộng hai lần. */
export async function decideDeposit(db: Database, id: string, action: "confirm" | "cancel", actor: string, now: number): Promise<"ok" | "not-pending"> {
  if (action === "cancel") {
    const result = await db.prepare("UPDATE vp_deposit_requests SET status = 'cancelled', decided_at = ?, decided_by = ? WHERE id = ? AND status = 'pending'").bind(now, actor, id).run();
    return result.meta.changes === 1 ? "ok" : "not-pending";
  }
  const results = await db.batch([
    db.prepare("UPDATE vp_deposit_requests SET status = 'confirmed', decided_at = ?, decided_by = ? WHERE id = ? AND status = 'pending'").bind(now, actor, id),
    db.prepare(`INSERT INTO vp_ledger (member_id, kind, amount, ref, note, actor, created_at)
      SELECT member_id, 'deposit', amount, id, 'Nạp ví, mã ' || transfer_code, ?, ? FROM vp_deposit_requests
      WHERE id = ? AND status = 'confirmed' AND NOT EXISTS (SELECT 1 FROM vp_ledger WHERE kind = 'deposit' AND ref = ?)`).bind(actor, now, id, id),
  ]);
  return results[0].meta.changes === 1 ? "ok" : "not-pending";
}

/** Trừ ví khi chốt đơn: chỉ ghi khi số dư đủ, kiểm tra ngay trong câu lệnh ghi. */
export async function spendFromWallet(db: Database, memberId: string, amount: number, note: string, actor: string, now: number): Promise<"ok" | "insufficient"> {
  const result = await db.prepare(`INSERT INTO vp_ledger (member_id, kind, amount, ref, note, actor, created_at)
    SELECT ?, 'spend', ?, '', ?, ?, ? WHERE (SELECT COALESCE(SUM(amount), 0) FROM vp_ledger WHERE member_id = ?) >= ?`)
    .bind(memberId, -amount, note, actor, now, memberId, amount).run();
  return result.meta.changes === 1 ? "ok" : "insufficient";
}

export async function adjustWallet(db: Database, memberId: string, amount: number, note: string, actor: string, now: number): Promise<"ok" | "insufficient"> {
  const result = await db.prepare(`INSERT INTO vp_ledger (member_id, kind, amount, ref, note, actor, created_at)
    SELECT ?, 'adjust', ?, '', ?, ?, ? WHERE (SELECT COALESCE(SUM(amount), 0) FROM vp_ledger WHERE member_id = ?) + ? >= 0`)
    .bind(memberId, amount, note, actor, now, memberId, amount).run();
  return result.meta.changes === 1 ? "ok" : "insufficient";
}

export async function getMember(db: Database, id: string): Promise<Member | null> {
  return db.prepare(`SELECT ${MEMBER_COLUMNS} FROM vp_members WHERE id = ?`).bind(id).first<Member>();
}

/** Tìm theo email, tên, điện thoại, mã giới thiệu, mã voucher hoặc nội dung chuyển khoản. */
export async function searchMembers(db: Database, query: string): Promise<Member[]> {
  const q = query.trim();
  if (!q) {
    return (await db.prepare(`SELECT ${MEMBER_COLUMNS} FROM vp_members ORDER BY last_login_at DESC LIMIT 50`).all<Member>()).results;
  }
  const like = `%${q.replace(/[%_]/g, "")}%`;
  const code = q.toUpperCase();
  return (await db.prepare(`SELECT ${MEMBER_COLUMNS} FROM vp_members WHERE email LIKE ? OR name LIKE ? OR phone LIKE ? OR ref_code = ?
    OR id IN (SELECT member_id FROM vp_vouchers WHERE code = ?) OR id IN (SELECT member_id FROM vp_deposit_requests WHERE transfer_code = ?)
    ORDER BY last_login_at DESC LIMIT 50`).bind(like, like, like, code, code, code).all<Member>()).results;
}

export async function pendingDeposits(db: Database): Promise<Array<DepositRequest & { email: string; name: string; phone: string }>> {
  return (await db.prepare(`SELECT r.*, m.email, m.name, m.phone FROM vp_deposit_requests r JOIN vp_members m ON m.id = r.member_id WHERE r.status = 'pending' ORDER BY r.created_at ASC LIMIT 100`).all<DepositRequest & { email: string; name: string; phone: string }>()).results;
}

/** Thành viên có hạng sắp hết trong 7 ngày tới, để nhân viên nhắc qua Zalo. */
export async function expiringTiers(db: Database, now: number): Promise<Array<{ member: Member; tier: TierState }>> {
  const rows = (await db.prepare(`SELECT DISTINCT member_id FROM vp_ledger WHERE kind = 'deposit' AND created_at > ?`).bind(now - 30 * DAY_MS).all<{ member_id: string }>()).results;
  const out: Array<{ member: Member; tier: TierState }> = [];
  for (const row of rows.slice(0, 200)) {
    const deposits = (await db.prepare("SELECT amount, created_at AS at FROM vp_ledger WHERE member_id = ? AND kind = 'deposit' AND created_at > ?").bind(row.member_id, now - 40 * DAY_MS).all<{ amount: number; at: number }>()).results;
    const tier = computeTier(deposits, now);
    if (tier.until && tier.until - now <= 7 * DAY_MS) {
      const member = await getMember(db, row.member_id);
      if (member) out.push({ member, tier });
    }
  }
  return out.sort((a, b) => (a.tier.until ?? 0) - (b.tier.until ?? 0));
}

export async function programStats(db: Database, now: number) {
  const one = async (sql: string, ...values: unknown[]) => ((await db.prepare(sql).bind(...values).first<{ n: number }>())?.n ?? 0);
  return {
    members: await one("SELECT COUNT(*) AS n FROM vp_members"),
    newMembers30: await one("SELECT COUNT(*) AS n FROM vp_members WHERE created_at > ?", now - 30 * DAY_MS),
    vouchersIssued: await one("SELECT COUNT(*) AS n FROM vp_vouchers WHERE kind = 'checkin'"),
    vouchersUsed: await one("SELECT COUNT(*) AS n FROM vp_vouchers WHERE kind = 'checkin' AND used_at IS NOT NULL"),
    stickersIssued: await one("SELECT COUNT(*) AS n FROM vp_vouchers WHERE kind = 'sticker'"),
    stickersUsed: await one("SELECT COUNT(*) AS n FROM vp_vouchers WHERE kind = 'sticker' AND used_at IS NOT NULL"),
    deposited: await one("SELECT COALESCE(SUM(amount), 0) AS n FROM vp_ledger WHERE kind = 'deposit'"),
    deposited30: await one("SELECT COALESCE(SUM(amount), 0) AS n FROM vp_ledger WHERE kind = 'deposit' AND created_at > ?", now - 30 * DAY_MS),
    spent: await one("SELECT COALESCE(-SUM(amount), 0) AS n FROM vp_ledger WHERE kind = 'spend'"),
    heldBalance: await one("SELECT COALESCE(SUM(amount), 0) AS n FROM vp_ledger"),
    pendingDeposits: await one("SELECT COUNT(*) AS n FROM vp_deposit_requests WHERE status = 'pending'"),
  };
}

export { DEPOSIT };
