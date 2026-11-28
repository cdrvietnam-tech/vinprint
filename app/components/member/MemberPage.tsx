"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import StorefrontFrame from "../storefront/StorefrontFrame";
import { CHECKIN, SHARE, VIP } from "../../lib/membership/rules";
import { loadGoogleIdentity, memberApi, vnDate, vnd } from "./member-client";
import "./member.css";

type Voucher = { code: string; kind: "checkin" | "sticker"; title: string; condition: string; expiresAt: number; status: "active" | "used" | "expired" };
type Program = { vipMaxDiscounts: string; freeshipRule: string; designRule: string; fastRule: string; depositOpen: boolean; bank: { bankName: string; account: string; name: string } | null };
type Summary = {
  member: { email: string; name: string; picture: string; phone: string; refCode: string };
  checkin: { stamps: number; target: number; checkedToday: boolean; monthlyIssued: number; monthlyCap: number };
  share: { count: number; target: number; cooldownUntil: number | null };
  vouchers: Voucher[];
  wallet: {
    balance: number; tier: "member" | "vip" | "vipmax"; tierLabel: string; tierUntil: number | null; total30: number;
    ledger: Array<{ kind: string; amount: number; note: string; at: number }>;
    pending: Array<{ amount: number; transferCode: string; createdAt: number; qrUrl: string }>;
  };
  program: Program;
};
type Config = { enabled: boolean; clientId: string; program?: Program };
type DepositResult = { transferCode: string; amount: number; qrUrl: string; bank: Program["bank"] };

const DAY = 86_400_000;
const STATUS_LABEL: Record<Voucher["status"], string> = { active: "Còn hạn", used: "Đã dùng", expired: "Hết hạn" };

function ProgramRules({ program }: { program?: Program }) {
  return <section className="vp-member-card vp-member-rules" aria-labelledby="member-rules-title">
    <h2 id="member-rules-title">Quyền lợi thành viên</h2>
    <div className="vp-member-rule-grid">
      <article><h3>Điểm danh 7 ngày</h3><p>Đăng nhập và bấm điểm danh đủ {CHECKIN.target} ngày trong {CHECKIN.windowDays} ngày: nhận voucher {vnd(CHECKIN.value)} cho đơn từ {vnd(CHECKIN.minOrder)}, hạn {CHECKIN.validDays} ngày. Tối đa {CHECKIN.monthlyCap} voucher mỗi tháng, dùng cùng quyền lợi VIP.</p></article>
      <article><h3>Chia sẻ nhận sticker</h3><p>Gửi link riêng của bạn; đủ {SHARE.target} người mở link: nhận phiếu sticker ngẫu nhiên tặng kèm đơn kế tiếp từ {vnd(SHARE.minOrder)}, hạn {SHARE.validDays} ngày. Mỗi tài khoản 1 phiếu mỗi {SHARE.cooldownDays} ngày.</p></article>
      <article><h3>VIP — nạp từ {vnd(VIP.vip)}/tháng</h3><p>Miễn phí giao hàng và miễn phí thiết kế.{program?.freeshipRule ? ` ${program.freeshipRule}` : ""}{program?.designRule ? ` ${program.designRule}` : ""}</p></article>
      <article><h3>VIP MAX — nạp từ {vnd(VIP.max)}/tháng</h3><p>Như VIP, thêm giá sỉ cho số lượng ít: giảm tới 50% so với giá lẻ tùy sản phẩm, ưu tiên làm nhanh và hỗ trợ 1-1.{program?.fastRule ? ` ${program.fastRule}` : ""}</p></article>
    </div>
    {program?.vipMaxDiscounts ? <div className="vp-member-discounts"><h3>Mức giảm VIP MAX theo sản phẩm</h3><pre>{program.vipMaxDiscounts}</pre></div> : null}
    <p className="vp-member-terms">Hạng tính theo tổng tiền nạp trong 30 ngày gần nhất; quyền lợi VIP hết sau 30 ngày kể từ ngày nạp. <strong>Số dư ví không mất</strong>, vẫn dùng để in theo giá lẻ khi hết hạng; số dư không đổi lại thành tiền mặt. Giá VIP trừ trước, voucher trừ sau; mỗi đơn dùng một voucher.</p>
  </section>;
}

function GoogleButton({ clientId, onDone }: { clientId: string; onDone: () => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    loadGoogleIdentity().then((google) => {
      if (cancelled || !holder.current) return;
      google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          const result = await memberApi<{ ok: boolean }>("/login", { credential });
          if (result.error) setError(result.error);
          else onDone();
        },
      });
      google.accounts.id.renderButton(holder.current, { theme: "outline", size: "large", text: "signin_with", shape: "pill", locale: "vi", width: 280 });
    }).catch(() => setError("Không tải được nút Google. Anh/chị tắt chặn quảng cáo hoặc thử trình duyệt khác."));
    return () => { cancelled = true; };
  }, [clientId, onDone]);
  return <div className="vp-member-google"><div ref={holder} />{error ? <p className="vp-member-error" role="alert">{error}</p> : null}</div>;
}

function Stamps({ stamps, target }: { stamps: number; target: number }) {
  return <ol className="vp-member-stamps" aria-label={`Đã điểm danh ${stamps} trên ${target} ngày`}>
    {Array.from({ length: target }, (_, i) => <li key={i} className={i < stamps ? "on" : ""}>{i + 1}</li>)}
  </ol>;
}

function Account({ summary, reload, now }: { summary: Summary; reload: () => void; now: number }) {
  const { member, checkin, share, vouchers, wallet, program } = summary;
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [phone, setPhone] = useState(member.phone);
  const [amount, setAmount] = useState<number>(VIP.vip);
  const [agree, setAgree] = useState(false);
  const [deposit, setDeposit] = useState<DepositResult | null>(null);
  const shareLink = `https://vinprint.vn/?gt=${member.refCode}`;

  async function doCheckin() {
    setBusy(true);
    const result = await memberApi<{ added: boolean; voucher: Voucher | null }>("/checkin", {});
    setBusy(false);
    if (result.error) return setNotice(result.error);
    setNotice(result.voucher ? `Chúc mừng! Bạn nhận ${result.voucher.title}: mã ${result.voucher.code}.` : result.added ? "Đã điểm danh hôm nay." : "Hôm nay bạn đã điểm danh rồi.");
    reload();
  }
  async function copyLink() {
    try {
      if (navigator.share) await navigator.share({ title: "VinPrint — in tem nhãn lấy nhanh", url: shareLink });
      else { await navigator.clipboard.writeText(shareLink); setNotice("Đã sao chép link chia sẻ."); }
    } catch { /* khách bấm huỷ */ }
  }
  async function savePhone(event: FormEvent) {
    event.preventDefault();
    const result = await memberApi<{ phone: string }>("/profile", { phone });
    setNotice(result.error || "Đã lưu số Zalo.");
  }
  async function createDeposit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const result = await memberApi<DepositResult>("/deposit", { amount, agree });
    setBusy(false);
    if (result.error) return setNotice(result.error);
    setDeposit(result);
    reload();
  }
  async function logout() {
    await memberApi("/logout", {});
    reload();
  }

  const daysLeft = wallet.tierUntil ? Math.max(0, Math.ceil((wallet.tierUntil - now) / DAY)) : null;
  const pending = deposit ? [] : wallet.pending;

  return <>
    {notice ? <p className="vp-member-notice" role="status">{notice}</p> : null}
    <section className="vp-member-card vp-member-profile">
      {member.picture
        // eslint-disable-next-line @next/next/no-img-element -- ảnh đại diện Google, không qua bộ tối ưu ảnh
        ? <img src={member.picture} alt="" width={56} height={56} referrerPolicy="no-referrer" /> : <span className="vp-member-avatar" aria-hidden="true">{(member.name || member.email).slice(0, 1).toUpperCase()}</span>}
      <div><h2>{member.name || "Thành viên VinPrint"}</h2><p>{member.email}</p></div>
      <span className={`vp-member-tier tier-${wallet.tier}`}>{wallet.tierLabel}</span>
      <button type="button" className="vp-member-link" onClick={logout}>Đăng xuất</button>
    </section>

    <div className="vp-member-grid">
      <section className="vp-member-card" aria-labelledby="wallet-title">
        <h2 id="wallet-title">Ví VinPrint</h2>
        <p className="vp-member-balance">{vnd(wallet.balance)}</p>
        <p className="vp-member-muted">Nạp trong 30 ngày: {vnd(wallet.total30)}.{wallet.tier !== "member" && daysLeft !== null ? ` Hạng ${wallet.tierLabel} còn ${daysLeft} ngày (đến ${vnDate(wallet.tierUntil as number)}).` : ` Nạp từ ${vnd(VIP.vip)} trong 30 ngày để lên VIP.`}</p>
        <p className="vp-member-muted">Khi chốt đơn qua Zalo, báo email thành viên để xưởng trừ ví và áp giá theo hạng.</p>
      </section>

      <section className="vp-member-card" aria-labelledby="checkin-title">
        <h2 id="checkin-title">Điểm danh nhận {vnd(CHECKIN.value)}</h2>
        <Stamps stamps={checkin.stamps} target={checkin.target} />
        <button type="button" className="vp-member-button" disabled={busy || checkin.checkedToday} onClick={doCheckin}>{checkin.checkedToday ? "Hôm nay đã điểm danh" : "Điểm danh hôm nay"}</button>
        <p className="vp-member-muted">{checkin.monthlyIssued >= checkin.monthlyCap ? "Bạn đã nhận đủ voucher điểm danh tháng này; dấu vẫn được giữ cho tháng sau." : `Đủ ${checkin.target} ngày trong ${CHECKIN.windowDays} ngày là nhận voucher.`}</p>
      </section>

      <section className="vp-member-card" aria-labelledby="share-title">
        <h2 id="share-title">Chia sẻ nhận sticker</h2>
        <p className="vp-member-progress"><strong>{share.count}</strong>/{share.target} người đã mở link</p>
        <div className="vp-member-share"><input readOnly value={shareLink} aria-label="Link chia sẻ của bạn" onFocus={(e) => e.currentTarget.select()} /><button type="button" className="vp-member-button" onClick={copyLink}>Chia sẻ</button></div>
        <p className="vp-member-muted">{share.cooldownUntil ? `Bạn vừa nhận phiếu; lượt mới tính tiếp, phiếu sau mở từ ${vnDate(share.cooldownUntil)}.` : "Mỗi người, mỗi máy chỉ tính một lần."}</p>
      </section>

      <section className="vp-member-card" aria-labelledby="phone-title">
        <h2 id="phone-title">Số Zalo nhận nhắc hạn</h2>
        <form className="vp-member-share" onSubmit={savePhone}><input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09xx xxx xxx" aria-label="Số điện thoại Zalo" maxLength={15} /><button className="vp-member-button" type="submit">Lưu</button></form>
        <p className="vp-member-muted">Xưởng nhắn trước 7 ngày và 2 ngày khi hạng VIP sắp hết.</p>
      </section>
    </div>

    <section className="vp-member-card" aria-labelledby="voucher-title">
      <h2 id="voucher-title">Voucher và phiếu quà</h2>
      {vouchers.length === 0 ? <p className="vp-member-muted">Chưa có voucher. Điểm danh hoặc chia sẻ link để nhận.</p> :
        <ul className="vp-member-vouchers">{vouchers.map((v) => <li key={v.code} className={`status-${v.status}`}><strong>{v.title}</strong><code>{v.code}</code><span>{v.condition} · hạn {vnDate(v.expiresAt)}</span><em>{STATUS_LABEL[v.status]}</em></li>)}</ul>}
    </section>

    <section className="vp-member-card" aria-labelledby="deposit-title">
      <h2 id="deposit-title">Nạp ví lên VIP</h2>
      {!program.depositOpen ? <p className="vp-member-muted">Nạp ví online sắp mở. Anh/chị nhắn Zalo xưởng để nạp và được xác nhận ngay.</p> : deposit ? <DepositQr deposit={deposit} /> :
        <form className="vp-member-deposit" onSubmit={createDeposit}>
          <div className="vp-member-amounts" role="group" aria-label="Chọn số tiền nạp">
            {[VIP.vip, VIP.max].map((value) => <button type="button" key={value} className={amount === value ? "on" : ""} onClick={() => setAmount(value)}>{vnd(value)}<small>{value >= VIP.max ? "VIP MAX" : "VIP"}</small></button>)}
            <label>Số khác<input type="number" min={100000} step={1000} value={amount} onChange={(e) => setAmount(Number(e.target.value))} /></label>
          </div>
          <label className="vp-member-agree"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} required /> Tôi đồng ý: quyền lợi VIP có hạn 30 ngày kể từ ngày nạp; số dư không mất, không đổi lại tiền mặt, chỉ dùng trả tiền in tại VinPrint.</label>
          <button className="vp-member-button" type="submit" disabled={!agree || busy}>Tạo mã chuyển khoản</button>
          <p className="vp-member-muted">Xưởng đối chiếu sao kê rồi cộng ví, thường trong giờ làm việc 09:00–17:30.</p>
        </form>}
      {pending.length ? <div className="vp-member-pending"><h3>Đang chờ xác nhận</h3>{pending.map((p) => <p key={p.transferCode}>{vnd(p.amount)} · nội dung <code>{p.transferCode}</code> · tạo {vnDate(p.createdAt)}{p.qrUrl ? <> · <a href={p.qrUrl} target="_blank" rel="noreferrer">Xem mã QR</a></> : null}</p>)}</div> : null}
      {wallet.ledger.length ? <table className="vp-member-ledger"><caption>Lịch sử ví</caption><thead><tr><th>Ngày</th><th>Nội dung</th><th>Số tiền</th></tr></thead><tbody>{wallet.ledger.map((row, i) => <tr key={i}><td>{vnDate(row.at)}</td><td>{row.note}</td><td className={row.amount < 0 ? "minus" : "plus"}>{row.amount > 0 ? "+" : ""}{vnd(row.amount)}</td></tr>)}</tbody></table> : null}
    </section>
  </>;
}

function DepositQr({ deposit }: { deposit: DepositResult }) {
  return <div className="vp-member-qr">
    {/* eslint-disable-next-line @next/next/no-img-element -- mã QR từ VietQR */}
    <img src={deposit.qrUrl} alt={`Mã QR chuyển khoản ${vnd(deposit.amount)}`} width={260} height={260} />
    <div>
      <p>Quét mã bằng app ngân hàng, hoặc chuyển khoản:</p>
      <p><strong>{vnd(deposit.amount)}</strong></p>
      {deposit.bank ? <p>{deposit.bank.bankName} · {deposit.bank.account} · {deposit.bank.name}</p> : null}
      <p>Nội dung: <code>{deposit.transferCode}</code> (ghi đúng để xưởng cộng ví)</p>
      <p className="vp-member-muted">Ví được cộng sau khi xưởng xác nhận.</p>
    </div>
  </div>;
}

type LoadedState = { config: Config; summary: Summary | null; now: number };
async function fetchMemberState(): Promise<LoadedState> {
  const cfg = await memberApi<Config>("/config");
  const config = cfg.error ? { enabled: false, clientId: "" } : cfg;
  const me = config.enabled ? await memberApi<Summary>("/me") : null;
  return { config, summary: me && !me.error ? me : null, now: Date.now() };
}

export default function MemberPage() {
  const [state, setState] = useState<LoadedState | null>(null);
  const reload = useCallback(() => { void fetchMemberState().then(setState); }, []);
  useEffect(() => { void fetchMemberState().then(setState); }, []);
  const config = state?.config;
  const summary = state?.summary ?? null;
  const loading = state === null;

  return <StorefrontFrame activePath="/thanh-vien" product={{ name: "Thành viên VinPrint", slug: "" }}>{({ zalo }) =>
    <div className="vp-member-page">
      <div className="vp-member-hero">
        <p className="vp-member-eyebrow">Thành viên VinPrint</p>
        <h1>Điểm danh nhận voucher, chia sẻ nhận sticker, nạp ví lên VIP</h1>
        <p>Đăng nhập bằng Google để giữ voucher, theo dõi ví và nhận giá theo hạng. Đơn hàng vẫn chốt qua Zalo như cũ.</p>
      </div>
      {loading ? <p className="vp-member-muted">Đang tải…</p> : !config?.enabled ? <section className="vp-member-card"><h2>Chương trình sắp mở</h2><p>Trong lúc chờ, anh/chị nhắn <a href={zalo} target="_blank" rel="noreferrer">Zalo xưởng</a> để được báo giá và ưu đãi.</p></section>
        : summary ? <Account summary={summary} reload={reload} now={state.now} />
        : <section className="vp-member-card vp-member-login"><h2>Đăng nhập để bắt đầu</h2><p>Chỉ dùng tên và email Google của bạn; VinPrint không đăng gì lên tài khoản của bạn.</p><GoogleButton clientId={config.clientId} onDone={reload} /><p className="vp-member-muted">Xem <Link href="/chinh-sach">chính sách bảo mật</Link>.</p></section>}
      <ProgramRules program={summary?.program ?? config?.program} />
    </div>}
  </StorefrontFrame>;
}
