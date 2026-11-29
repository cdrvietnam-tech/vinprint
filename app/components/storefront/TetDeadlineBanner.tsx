"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { TET_GUIDES, TET_PAGES, TET_SEASON, formatVnDate, tetDeadlineState, type TetDeadlineState } from "../../lib/tet-deadline";
import "./tet-deadline.css";

/** Dải nhắc hạn chót nhận đơn Tết; tính ngày trên máy khách để trang dựng sẵn không bị lệch ngày. */
export default function TetDeadlineBanner({ guides = false,compact=false }: { guides?: boolean;compact?:boolean }) {
  const [state, setState] = useState<TetDeadlineState | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setState(tetDeadlineState(Date.now())));
    return () => cancelAnimationFrame(frame);
  }, []);
  const phase = state?.phase ?? "open";
  if (phase === "hidden") return null;
  const lastOrder = `${formatVnDate(TET_SEASON.lastOrderDay)} (${TET_SEASON.lastOrderLunar})`;
  return <section className="vp-tet-deadline" aria-label="Lịch nhận đơn Tết" data-tet-deadline>
    <div className="vp-tet-deadline-main">
      {phase === "closed"
        ? <p><strong>Xưởng đang nghỉ Tết</strong> từ {formatVnDate(TET_SEASON.closedFrom)} ({TET_SEASON.closedFromLunar}). Anh/chị vẫn nhắn Zalo để xưởng xếp lịch in đầu năm.</p>
        : <p>{state?.phase === "open" ? <span className="vp-tet-deadline-count"><b>{state.daysLeft}</b> ngày</span> : null}<span><strong>Nhận đơn in Tết đến hết {lastOrder}.</strong> Xưởng nghỉ Tết từ {formatVnDate(TET_SEASON.closedFrom)} ({TET_SEASON.closedFromLunar}). Đơn giao tỉnh nên chốt sớm để kịp vận chuyển trước Tết.</span></p>}
    </div>
    {compact?<details className="vp-tet-deadline-details"><summary>Chủ đề & cẩm nang mùa Tết</summary><div>    <nav aria-label="Hướng dẫn in tem Tết">{TET_PAGES.map((page) => <Link prefetch={false} key={page.href} href={page.href}>{page.label}</Link>)}</nav>
    {guides ? <div className="vp-tet-guides"><span>Cẩm nang mùa Tết:</span>{TET_GUIDES.map((guide) => <Link prefetch={false} key={guide.href} href={guide.href}>{guide.label}</Link>)}</div> : null}</div></details>:<>    <nav aria-label="Hướng dẫn in tem Tết">{TET_PAGES.map((page) => <Link prefetch={false} key={page.href} href={page.href}>{page.label}</Link>)}</nav>
    {guides ? <div className="vp-tet-guides"><span>Cẩm nang mùa Tết:</span>{TET_GUIDES.map((guide) => <Link prefetch={false} key={guide.href} href={guide.href}>{guide.label}</Link>)}</div> : null}</>}
  </section>;
}
