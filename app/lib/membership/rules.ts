import config from "./config.json";

// Quy tắc chương trình thành viên do chủ duyệt ngày 28/11/2026 (KE-HOACH-THANH-VIEN-VIP.md).
// Đổi con số ở đây; mọi màn hình và API đọc từ một chỗ này.
export const DAY_MS = 86_400_000;
export const CHECKIN = { target: 7, windowDays: 10, value: 20_000, minOrder: 100_000, validDays: 30, monthlyCap: 2 } as const;
export const SHARE = { target: 5, minOrder: 200_000, validDays: 60, cooldownDays: 30, minStaySeconds: 5 } as const;
export const VIP = { vip: 500_000, max: 1_000_000, windowDays: 30 } as const;
export const DEPOSIT = { min: 100_000, max: 50_000_000, maxPending: 3 } as const;
export const SESSION_DAYS = 60;

export type Tier = "member" | "vip" | "vipmax";
export const TIER_LABEL: Record<Tier, string> = { member: "Thành viên", vip: "VIP", vipmax: "VIP MAX" };

/** Phần thành viên chỉ bật khi đã có cơ sở dữ liệu và mã đăng nhập Google. */
export const MEMBERSHIP_CONFIGURED = Boolean(config.d1DatabaseId && config.googleClientId);
export const GOOGLE_CLIENT_ID: string = config.googleClientId;

/** Ngày theo giờ Việt Nam, dạng YYYY-MM-DD. */
export function vnDay(ms: number): string {
  return new Date(ms + 7 * 3_600_000).toISOString().slice(0, 10);
}
export function vnMonth(ms: number): string {
  return vnDay(ms).slice(0, 7);
}
/** Mốc 00:00 giờ Việt Nam của ngày đầu tháng chứa ms. */
export function vnMonthStart(ms: number): number {
  return Date.parse(`${vnMonth(ms)}-01T00:00:00+07:00`);
}
export function addDays(day: string, delta: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + delta * DAY_MS).toISOString().slice(0, 10);
}

export type Deposit = { amount: number; at: number };
export type TierState = { tier: Tier; until: number | null; total30: number };

function tierFor(total: number): Tier {
  if (total >= VIP.max) return "vipmax";
  if (total >= VIP.vip) return "vip";
  return "member";
}

/** Hạng xét theo tổng nạp trong 30 ngày gần nhất; until là lúc hạng hiện tại hết. */
export function computeTier(deposits: Deposit[], now: number): TierState {
  const windowMs = VIP.windowDays * DAY_MS;
  const live = deposits.filter((d) => d.amount > 0 && d.at > now - windowMs && d.at <= now).sort((a, b) => a.at - b.at);
  const total30 = live.reduce((sum, d) => sum + d.amount, 0);
  const tier = tierFor(total30);
  if (tier === "member") return { tier, until: null, total30 };
  const floor = tier === "vipmax" ? VIP.max : VIP.vip;
  let remaining = total30;
  for (const d of live) {
    remaining -= d.amount;
    if (remaining < floor) return { tier, until: d.at + windowMs, total30 };
  }
  return { tier, until: null, total30 };
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function randomCode(length: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

export function isValidDepositAmount(amount: unknown): amount is number {
  return typeof amount === "number" && Number.isInteger(amount) && amount >= DEPOSIT.min && amount <= DEPOSIT.max && amount % 1000 === 0;
}

export function normalizePhone(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const digits = value.replace(/[\s.\-]/g, "");
  if (digits === "") return "";
  return /^(\+84|0)\d{9,10}$/.test(digits) ? digits : null;
}

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(amount)}đ`;
}

/** Link mã VietQR (img.vietqr.io) cho một khoản nạp; tài khoản nhận do chủ nhập trong quản trị. */
export function vietQrUrl(bank: { bin: string; account: string; name: string }, amount: number, note: string): string {
  const params = new URLSearchParams({ amount: String(amount), addInfo: note, accountName: bank.name });
  return `https://img.vietqr.io/image/${encodeURIComponent(bank.bin)}-${encodeURIComponent(bank.account)}-compact2.png?${params}`;
}
