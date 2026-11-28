"use client";
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";

type Member = { id: string; email: string; name: string; phone: string; ref_code: string; created_at: number; balance?: number; tierLabel?: string; tierUntil?: number | null };
type Pending = { id: string; member_id: string; amount: number; transfer_code: string; created_at: number; email: string; name: string; phone: string };
type Settings = { bank: { bin: string; account: string; name: string; bankName: string }; vipMaxDiscounts: string; freeshipRule: string; designRule: string; fastRule: string };
type Overview = {
  stats: Record<string, number>;
  pending: Pending[];
  expiring: Array<{ id: string; email: string; name: string; phone: string; tierLabel: string; until: number }>;
  settings: Settings;
  googleReady: boolean;
  error?: string;
};
type Voucher = { code: string; kind: string; value: number; min_order: number; issued_at: number; expires_at: number; used_at: number | null; used_by: string | null; used_note: string };
type Detail = {
  member: Member;
  vouchers: Voucher[];
  wallet: { balance: number; tierLabel: string; until: number | null; total30: number; ledger: Array<{ id: number; kind: string; amount: number; note: string; actor: string; created_at: number }> };
  checkin: { stamps: number; target: number };
  share: { count: number; target: number };
};

const input = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm";
const button = "whitespace-nowrap rounded-lg bg-red-700 px-3 py-2 text-sm font-bold text-white hover:bg-red-800 disabled:opacity-50";
const ghost = "whitespace-nowrap rounded-lg border border-gray-300 px-3 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50";
const vnd = (n: number) => `${new Intl.NumberFormat("vi-VN").format(n)}đ`;
const date = (ms: number) => new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(ms);
const KIND: Record<string, string> = { deposit: "Nạp", spend: "Trừ đơn", adjust: "Điều chỉnh" };

async function api<T>(path: string, body?: unknown): Promise<T & { error?: string; message?: string }> {
  const response = await fetch(`/api/admin/members${path}`, body === undefined ? { cache: "no-store" } : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string; message?: string };
  if (!response.ok && !data.error) return { ...data, error: data.message || `Lỗi ${response.status}` };
  return data;
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return <section className="rounded-2xl border border-gray-200 bg-white p-5"><h2 className="mb-3 text-base font-black text-gray-900">{title}</h2>{children}</section>;
}

function zaloHref(phone: string) {
  const digits = phone.replace(/^\+84/, "0").replace(/\D/g, "");
  return digits ? `https://zalo.me/${digits}` : "";
}

export default function MembersAdmin() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherInfo, setVoucherInfo] = useState<{ voucher: Voucher; member: Member } | null>(null);
  const [voucherNote, setVoucherNote] = useState("");
  const [settings, setSettings] = useState<Settings | null>(null);

  const [now, setNow] = useState(0);
  const applyOverview = useCallback((data: Overview) => {
    if (data.error) { setMessage(data.error); return; }
    setOverview(data);
    setNow(Date.now());
    setSettings((current) => current ?? data.settings);
  }, []);
  const load = useCallback(() => { void api<Overview>("/overview").then(applyOverview); }, [applyOverview]);
  const search = useCallback((q: string) => {
    void api<{ members: Member[] }>(`/?q=${encodeURIComponent(q)}`).then((data) => { if (!data.error) setMembers(data.members); });
  }, []);
  const openMember = useCallback(async (id: string) => {
    const data = await api<Detail>(`/detail?id=${encodeURIComponent(id)}`);
    if (data.error) setMessage(data.error); else setDetail(data);
  }, []);
  useEffect(() => {
    void api<Overview>("/overview").then(applyOverview);
    void api<{ members: Member[] }>("/?q=").then((data) => { if (!data.error) setMembers(data.members); });
  }, [applyOverview]);

  async function decide(id: string, action: "confirm" | "cancel", label: string) {
    if (!window.confirm(action === "confirm" ? `Đã thấy tiền về tài khoản cho ${label}? Bấm OK để cộng ví.` : `Huỷ yêu cầu nạp ${label}?`)) return;
    const result = await api<{ result: string }>("/deposit", { id, action });
    setMessage(result.error || (result.result === "ok" ? (action === "confirm" ? "Đã cộng ví." : "Đã huỷ yêu cầu.") : "Yêu cầu này đã được xử lý trước đó."));
    load();
    if (detail) void openMember(detail.member.id);
  }

  async function lookupVoucher(event: FormEvent) {
    event.preventDefault();
    const data = await api<{ voucher: Voucher; member: Member }>(`/voucher?code=${encodeURIComponent(voucherCode)}`);
    if (data.error) { setVoucherInfo(null); setMessage(data.error); } else setVoucherInfo(data);
  }
  async function useVoucher() {
    if (!voucherInfo) return;
    const result = await api<{ result: string }>("/voucher", { code: voucherInfo.voucher.code, note: voucherNote });
    setMessage(result.message || result.error || "");
    setVoucherInfo(null); setVoucherCode(""); setVoucherNote("");
    load();
  }

  async function walletAction(event: FormEvent<HTMLFormElement>, kind: "spend" | "adjust") {
    event.preventDefault();
    if (!detail) return;
    const element = event.currentTarget;
    const form = new FormData(element);
    const amount = Number(String(form.get("amount") || "").replace(/[.,\s]/g, ""));
    const note = String(form.get("note") || "");
    const verb = kind === "spend" ? `Trừ ${vnd(amount)}` : `Điều chỉnh ${amount > 0 ? "+" : ""}${vnd(amount)}`;
    if (!window.confirm(`${verb} ví của ${detail.member.email}?\nGhi chú: ${note}`)) return;
    const result = await api<{ result: string }>(`/${kind}`, { memberId: detail.member.id, amount, note });
    setMessage(result.message || result.error || "");
    if (!result.error) element.reset();
    void openMember(detail.member.id);
    load();
  }

  async function saveSettings(event: FormEvent) {
    event.preventDefault();
    if (!settings) return;
    const result = await api<{ settings: Settings }>("/settings", settings);
    setMessage(result.error || "Đã lưu cài đặt chương trình.");
    if (!result.error) setSettings(result.settings);
  }

  if (!overview) return <div className="p-6 text-sm text-gray-600">{message || "Đang tải…"}</div>;
  const s = overview.stats;

  return <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
    {!overview.googleReady ? <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">Chưa có mã đăng nhập Google (googleClientId), khách chưa đăng nhập được.</p> : null}
    {message ? <p className="rounded-xl bg-gray-100 px-4 py-3 text-sm font-medium text-gray-700" role="status">{message}</p> : null}

    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {[
        ["Thành viên", `${s.members} (+${s.newMembers30} trong 30 ngày)`],
        ["Đã nạp 30 ngày", vnd(s.deposited30)],
        ["Số dư khách đang giữ", vnd(s.heldBalance)],
        ["Chờ xác nhận nạp", String(s.pendingDeposits)],
        ["Voucher 20k phát / dùng", `${s.vouchersIssued} / ${s.vouchersUsed}`],
        ["Phiếu sticker phát / dùng", `${s.stickersIssued} / ${s.stickersUsed}`],
        ["Tổng nạp", vnd(s.deposited)],
        ["Tổng đã trừ đơn", vnd(s.spent)],
      ].map(([label, value]) => <div key={label} className="rounded-xl border border-gray-200 bg-white p-3"><p className="text-xs font-bold text-gray-500">{label}</p><p className="text-lg font-black text-gray-900">{value}</p></div>)}
    </div>

    <Card title={`Yêu cầu nạp chờ xác nhận (${overview.pending.length})`}>
      {overview.pending.length === 0 ? <p className="text-sm text-gray-500">Không có yêu cầu nào.</p> :
        <table className="w-full text-sm"><thead><tr className="text-left text-gray-500"><th>Khách</th><th>Số tiền</th><th>Nội dung CK</th><th>Tạo lúc</th><th /></tr></thead><tbody>
          {overview.pending.map((p) => <tr key={p.id} className="border-t border-gray-100"><td className="py-2">{p.name || p.email}<br /><span className="text-xs text-gray-500">{p.email}{p.phone ? ` · ${p.phone}` : ""}</span></td><td className="font-bold">{vnd(p.amount)}</td><td><code className="font-bold text-red-700">{p.transfer_code}</code></td><td>{date(p.created_at)}</td>
            <td className="space-x-2 text-right"><button className={button} onClick={() => decide(p.id, "confirm", `${p.transfer_code} (${vnd(p.amount)})`)}>Đã nhận tiền</button><button className={ghost} onClick={() => decide(p.id, "cancel", p.transfer_code)}>Huỷ</button></td></tr>)}
        </tbody></table>}
      <p className="mt-2 text-xs text-gray-500">Chỉ bấm “Đã nhận tiền” sau khi thấy đúng số tiền và nội dung chuyển khoản trong sao kê.</p>
    </Card>

    <div className="grid gap-5 md:grid-cols-2">
      <Card title="Dùng voucher / phiếu sticker khi chốt đơn">
        <form className="flex gap-2" onSubmit={lookupVoucher}><input className={input} value={voucherCode} onChange={(e) => setVoucherCode(e.target.value)} placeholder="VP20-XXXXXX hoặc STK-XXXXXX" /><button className={button}>Tra mã</button></form>
        {voucherInfo ? <div className="mt-3 space-y-2 rounded-xl bg-gray-50 p-3 text-sm">
          <p><b>{voucherInfo.voucher.kind === "checkin" ? `Voucher ${vnd(voucherInfo.voucher.value)}` : "Phiếu sticker tặng kèm"}</b> · đơn từ {vnd(voucherInfo.voucher.min_order)} · hạn {date(voucherInfo.voucher.expires_at)}</p>
          <p>Của: {voucherInfo.member?.email}</p>
          {voucherInfo.voucher.used_at ? <p className="font-bold text-red-700">Đã dùng {date(voucherInfo.voucher.used_at)} ({voucherInfo.voucher.used_note})</p>
            : voucherInfo.voucher.expires_at < now ? <p className="font-bold text-red-700">Đã hết hạn</p>
            : <><input className={input} value={voucherNote} onChange={(e) => setVoucherNote(e.target.value)} placeholder="Ghi chú đơn (tên khách, ngày, tổng tiền)" /><button className={button} onClick={useVoucher}>Đánh dấu đã dùng</button></>}
          <p className="text-xs text-gray-500">Thứ tự trừ: giá VIP trước, voucher sau; voucher 20k chỉ áp khi đơn sau giảm còn từ 100.000đ. Mỗi đơn một voucher.</p>
        </div> : null}
      </Card>

      <Card title={`Hạng VIP sắp hết trong 7 ngày (${overview.expiring.length})`}>
        {overview.expiring.length === 0 ? <p className="text-sm text-gray-500">Chưa có ai.</p> :
          <ul className="space-y-2 text-sm">{overview.expiring.map((m) => <li key={m.id} className="flex items-center justify-between gap-2"><span>{m.name || m.email} · {m.tierLabel} hết {date(m.until)}</span>{m.phone ? <a className={ghost} href={zaloHref(m.phone)} target="_blank" rel="noreferrer">Nhắn Zalo</a> : <span className="text-xs text-gray-400">chưa có số Zalo</span>}</li>)}</ul>}
        <p className="mt-2 text-xs text-gray-500">Nhắc khách trước 7 ngày và 2 ngày. Số dư không mất khi hết hạng.</p>
      </Card>
    </div>

    <Card title="Thành viên">
      <form className="mb-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); search(query); }}><input className={input} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Email, tên, số điện thoại, mã giới thiệu, mã voucher, nội dung CK" /><button className={button}>Tìm</button></form>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <ul className="max-h-[520px] space-y-1 overflow-auto text-sm">{members.map((m) => <li key={m.id}><button className={`w-full rounded-lg px-3 py-2 text-left hover:bg-gray-50 ${detail?.member.id === m.id ? "bg-red-50" : ""}`} onClick={() => openMember(m.id)}><b>{m.name || m.email}</b> · {m.tierLabel} · {vnd(m.balance ?? 0)}<br /><span className="text-xs text-gray-500">{m.email}{m.phone ? ` · ${m.phone}` : ""}</span></button></li>)}
          {members.length === 0 ? <li className="text-gray-500">Chưa có thành viên.</li> : null}</ul>
        {detail ? <div className="space-y-3 text-sm">
          <div className="rounded-xl bg-gray-50 p-3"><p className="text-base font-black">{detail.member.name || detail.member.email}</p><p>{detail.member.email}{detail.member.phone ? ` · Zalo ${detail.member.phone}` : ""} · mã GT {detail.member.ref_code}</p>
            <p>Hạng <b>{detail.wallet.tierLabel}</b>{detail.wallet.until ? ` đến ${date(detail.wallet.until)}` : ""} · nạp 30 ngày {vnd(detail.wallet.total30)} · số dư <b>{vnd(detail.wallet.balance)}</b></p>
            <p>Điểm danh {detail.checkin.stamps}/{detail.checkin.target} · chia sẻ {detail.share.count}/{detail.share.target}</p></div>
          <form className="grid grid-cols-[120px_1fr_auto] gap-2" onSubmit={(e) => walletAction(e, "spend")}><input className={input} name="amount" inputMode="numeric" placeholder="Số tiền" required /><input className={input} name="note" placeholder="Đơn hàng (bắt buộc)" required /><button className={button}>Trừ ví</button></form>
          <form className="grid grid-cols-[120px_1fr_auto] gap-2" onSubmit={(e) => walletAction(e, "adjust")}><input className={input} name="amount" inputMode="numeric" placeholder="+/− số tiền" required /><input className={input} name="note" placeholder="Lý do điều chỉnh (bắt buộc)" required /><button className={ghost}>Điều chỉnh</button></form>
          <p className="text-xs text-gray-500">Sổ ví chỉ ghi thêm, không sửa hay xoá dòng cũ. Ghi sai thì ghi một dòng điều chỉnh ngược lại.</p>
          <table className="w-full"><thead><tr className="text-left text-gray-500"><th>Lúc</th><th>Loại</th><th>Ghi chú</th><th>Người làm</th><th className="text-right">Số tiền</th></tr></thead><tbody>
            {detail.wallet.ledger.map((r) => <tr key={r.id} className="border-t border-gray-100"><td className="py-1">{date(r.created_at)}</td><td>{KIND[r.kind] || r.kind}</td><td>{r.note}</td><td className="text-xs">{r.actor}</td><td className={`text-right font-bold ${r.amount < 0 ? "text-red-700" : "text-green-700"}`}>{vnd(r.amount)}</td></tr>)}
          </tbody></table>
          <p className="font-bold">Voucher</p>
          <ul className="space-y-1">{detail.vouchers.map((v) => <li key={v.code}><code className="font-bold">{v.code}</code> · {v.kind === "checkin" ? vnd(v.value) : "sticker"} · hạn {date(v.expires_at)} · {v.used_at ? `đã dùng (${v.used_by})` : v.expires_at < now ? "hết hạn" : "còn hạn"}</li>)}</ul>
        </div> : <p className="text-sm text-gray-500">Chọn một thành viên để xem ví, voucher và trừ tiền khi chốt đơn.</p>}
      </div>
    </Card>

    {settings ? <Card title="Cài đặt chương trình">
      <form className="space-y-3 text-sm" onSubmit={saveSettings}>
        <p className="text-xs text-gray-500">Tài khoản nhận tiền nạp ví. Mã BIN ngân hàng xem tại vietqr.io (ví dụ Vietcombank 970436). Để trống số tài khoản thì khách chưa nạp online được.</p>
        <div className="grid gap-2 md:grid-cols-4">
          <label className="block text-xs font-bold text-gray-600">Tên ngân hàng<input className={input} value={settings.bank.bankName} onChange={(e) => setSettings({ ...settings, bank: { ...settings.bank, bankName: e.target.value } })} /></label>
          <label className="block text-xs font-bold text-gray-600">Mã BIN<input className={input} inputMode="numeric" value={settings.bank.bin} onChange={(e) => setSettings({ ...settings, bank: { ...settings.bank, bin: e.target.value } })} /></label>
          <label className="block text-xs font-bold text-gray-600">Số tài khoản<input className={input} value={settings.bank.account} onChange={(e) => setSettings({ ...settings, bank: { ...settings.bank, account: e.target.value } })} /></label>
          <label className="block text-xs font-bold text-gray-600">Chủ tài khoản<input className={input} value={settings.bank.name} onChange={(e) => setSettings({ ...settings, bank: { ...settings.bank, name: e.target.value } })} /></label>
        </div>
        <label className="block text-xs font-bold text-gray-600">Mức giảm VIP MAX theo sản phẩm (mỗi dòng một sản phẩm, hiện cho khách xem)<textarea className={`${input} min-h-[120px]`} value={settings.vipMaxDiscounts} onChange={(e) => setSettings({ ...settings, vipMaxDiscounts: e.target.value })} placeholder={"Tem giấy cán màng: giảm 30%, giá sàn ...\nTem nhựa chống nước: giảm 20%, giá sàn ..."} /></label>
        <div className="grid gap-2 md:grid-cols-3">
          <label className="block text-xs font-bold text-gray-600">Điều kiện freeship<input className={input} value={settings.freeshipRule} onChange={(e) => setSettings({ ...settings, freeshipRule: e.target.value })} placeholder="Freeship nội thành cho đơn từ ..., tối đa ...đ/đơn." /></label>
          <label className="block text-xs font-bold text-gray-600">Phạm vi miễn phí thiết kế<input className={input} value={settings.designRule} onChange={(e) => setSettings({ ...settings, designRule: e.target.value })} placeholder="Miễn phí 1 mẫu, sửa tối đa ... lần mỗi đơn." /></label>
          <label className="block text-xs font-bold text-gray-600">Ưu tiên làm nhanh VIP MAX<input className={input} value={settings.fastRule} onChange={(e) => setSettings({ ...settings, fastRule: e.target.value })} placeholder="Trả hàng trong ... giờ làm việc." /></label>
        </div>
        <button className={button}>Lưu cài đặt</button>
      </form>
    </Card> : null}
  </div>;
}
