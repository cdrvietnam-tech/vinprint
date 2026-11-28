// Kiểm tra mã đăng nhập (ID token) do nút "Đăng nhập bằng Google" trả về.
// Chỉ cần Client ID công khai; chữ ký được đối chiếu với khóa công khai của Google.

export type GoogleProfile = { sub: string; email: string; name: string; picture: string };
type Jwk = JsonWebKey & { kid?: string };

const CERTS_URL = "https://www.googleapis.com/oauth2/v3/certs";
let cachedKeys: { keys: Jwk[]; expiresAt: number } | null = null;

async function googleKeys(fetcher: typeof fetch, now: number): Promise<Jwk[]> {
  if (cachedKeys && cachedKeys.expiresAt > now) return cachedKeys.keys;
  const response = await fetcher(CERTS_URL);
  if (!response.ok) throw new Error(`google certs ${response.status}`);
  const body = (await response.json()) as { keys: Jwk[] };
  cachedKeys = { keys: body.keys, expiresAt: now + 3_600_000 };
  return body.keys;
}

function base64UrlDecode(value: string): Uint8Array<ArrayBuffer> {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export async function verifyGoogleIdToken(
  token: string,
  clientId: string,
  now: number,
  fetcher: typeof fetch = fetch,
): Promise<GoogleProfile | null> {
  if (!clientId || typeof token !== "string" || token.length > 4096) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  let header: { alg?: string; kid?: string };
  let payload: Record<string, unknown>;
  try {
    header = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0])));
    payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[1])));
  } catch {
    return null;
  }
  if (header.alg !== "RS256" || !header.kid) return null;
  const jwk = (await googleKeys(fetcher, now)).find((key) => key.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, base64UrlDecode(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  if (!valid) return null;

  const seconds = Math.floor(now / 1000);
  if (payload.iss !== "accounts.google.com" && payload.iss !== "https://accounts.google.com") return null;
  if (payload.aud !== clientId) return null;
  if (typeof payload.exp !== "number" || payload.exp < seconds) return null;
  if (typeof payload.iat === "number" && payload.iat > seconds + 300) return null;
  if (payload.email_verified !== true || typeof payload.email !== "string" || typeof payload.sub !== "string") return null;
  return {
    sub: payload.sub,
    email: payload.email.toLowerCase(),
    name: typeof payload.name === "string" ? payload.name.slice(0, 120) : "",
    picture: typeof payload.picture === "string" && payload.picture.startsWith("https://") ? payload.picture.slice(0, 500) : "",
  };
}

/** Chỉ dùng trong test. */
export function resetGoogleKeyCache(): void {
  cachedKeys = null;
}
