"use client";

// Gọi API thành viên từ trình duyệt. Mọi lỗi trả về dạng { error } để màn hình hiện thẳng cho khách.
export async function memberApi<T>(path: string, body?: unknown): Promise<T & { error?: string }> {
  try {
    const response = await fetch(`/api/member${path}`, body === undefined
      ? { credentials: "same-origin", cache: "no-store" }
      : { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = (await response.json().catch(() => ({}))) as T & { error?: string };
    if (!response.ok && !data.error) return { ...data, error: "Có lỗi, anh/chị thử lại sau ít phút." };
    return data;
  } catch {
    return { error: "Mất kết nối, anh/chị thử lại." } as T & { error?: string };
  }
}

/** Mã thiết bị ngẫu nhiên, chỉ để đếm mỗi máy một lượt cho link chia sẻ. */
export function deviceId(): string {
  try {
    const saved = localStorage.getItem("vp_device");
    if (saved && /^[a-zA-Z0-9-]{8,64}$/.test(saved)) return saved;
    const created = crypto.randomUUID();
    localStorage.setItem("vp_device", created);
    return created;
  } catch {
    return crypto.randomUUID();
  }
}

type GoogleId = {
  accounts: { id: {
    initialize(options: { client_id: string; callback: (response: { credential: string }) => void; ux_mode?: string; auto_select?: boolean }): void;
    renderButton(element: HTMLElement, options: Record<string, unknown>): void;
  } };
};

let gisPromise: Promise<GoogleId> | null = null;
export function loadGoogleIdentity(): Promise<GoogleId> {
  const existing = (window as unknown as { google?: GoogleId }).google;
  if (existing?.accounts?.id) return Promise.resolve(existing);
  gisPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => {
      const loaded = (window as unknown as { google?: GoogleId }).google;
      if (loaded?.accounts?.id) resolve(loaded);
      else reject(new Error("gsi"));
    };
    script.onerror = () => { gisPromise = null; reject(new Error("gsi")); };
    document.head.appendChild(script);
  });
  return gisPromise;
}

export function vnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(amount)}đ`;
}

export function vnDate(ms: number): string {
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" }).format(ms);
}
