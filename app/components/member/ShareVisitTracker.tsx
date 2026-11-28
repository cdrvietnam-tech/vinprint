"use client";
import { useEffect } from "react";
import { SHARE } from "../../lib/membership/rules";
import { deviceId } from "./member-client";

// Người mở link vinprint.vn/?gt=<mã> và ở lại vài giây thì tính một lượt cho người giới thiệu.
export default function ShareVisitTracker() {
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("gt")?.trim().toUpperCase();
    if (!code || !/^[A-Z0-9]{7}$/.test(code)) return;
    try {
      if (sessionStorage.getItem(`vp_gt_${code}`)) return;
    } catch { /* trình duyệt chặn bộ nhớ: vẫn gửi, máy chủ tự chống trùng */ }
    let sent = false;
    const send = () => {
      if (sent || document.visibilityState !== "visible") return;
      sent = true;
      try { sessionStorage.setItem(`vp_gt_${code}`, "1"); } catch { /* bỏ qua */ }
      void fetch("/api/member/share-visit", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, device: deviceId() }) }).catch(() => undefined);
    };
    const timer = window.setTimeout(send, SHARE.minStaySeconds * 1000);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}
