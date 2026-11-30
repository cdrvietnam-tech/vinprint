export type VinPrintEventName =
  | "click_phone"
  | "click_zalo"
  | "click_messenger"
  | "load_google_map"
  | "open_google_maps"
  | "view_pricing";

export type VinPrintEvent = {
  name: VinPrintEventName;
  at: string;
  detail?: Record<string, string | number | boolean | null>;
};

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackEvent(
  name: VinPrintEventName,
  detail?: Record<string, string | number | boolean | null>,
) {
  if (typeof window === "undefined") return;

  const event: VinPrintEvent = {
    name,
    at: new Date().toISOString(),
    detail,
  };

  try {
    const previous = JSON.parse(
      window.localStorage.getItem("vinprint_conversion_events") || "[]",
    ) as VinPrintEvent[];
    window.localStorage.setItem(
      "vinprint_conversion_events",
      JSON.stringify([...previous.slice(-99), event]),
    );
  } catch {
    // Tracking must never interrupt the customer journey.
  }

  // Chỉ dùng MỘT đường đo: GA4 trực tiếp qua gtag (tránh ghi nhận 2 lần).
  window.gtag?.("event", name, detail ?? {});
  // Meta Pixel (nếu đã bật): lượt bấm Zalo, gọi, Messenger tính là "Contact" để tối ưu quảng cáo Facebook.
  if (name === "click_zalo" || name === "click_phone" || name === "click_messenger") {
    window.fbq?.("track", "Contact", { channel: name.replace("click_", ""), position: detail?.position ?? null });
  }
  const payload = JSON.stringify(event);
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/analytics", new Blob([payload], { type: "application/json" }));
  } else {
    void fetch("/api/analytics", {
      method: "POST",
      body: payload,
      headers: { "Content-Type": "application/json" },
      keepalive: true,
    }).catch(() => undefined);
  }
  window.dispatchEvent(new CustomEvent("vinprint:conversion", { detail: event }));
}
