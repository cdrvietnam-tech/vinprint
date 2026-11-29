import assert from "node:assert/strict";
import { test } from "node:test";
import { ACCESS_ADMIN_AUD, ACCESS_TEAM_DOMAIN, accessTokenFrom, resetAccessKeyCache, verifyAccessJwt } from "../app/lib/access-jwt";

async function signer(kid = "k1") {
  const pair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
  const jwk = { ...(await crypto.subtle.exportKey("jwk", pair.publicKey)), kid };
  const b64 = (d: string | ArrayBuffer) => Buffer.from(typeof d === "string" ? d : new Uint8Array(d)).toString("base64url");
  const sign = async (claims: Record<string, unknown>, headerKid = kid) => {
    const head = b64(JSON.stringify({ alg: "RS256", kid: headerKid })), body = b64(JSON.stringify(claims));
    return `${head}.${body}.${b64(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(`${head}.${body}`)))}`;
  };
  return { jwk, sign };
}

const NOW = Date.parse("2026-11-29T08:00:00Z");
const good = { aud: [ACCESS_ADMIN_AUD], iss: ACCESS_TEAM_DOMAIN, email: "CdrVietnam@gmail.com", exp: NOW / 1000 + 600 };

test("JWT Access hợp lệ trả email; sai AUD, sai nơi cấp, hết hạn, chữ ký giả đều bị từ chối", async () => {
  resetAccessKeyCache();
  const { jwk, sign } = await signer();
  const fetcher = (async () => Response.json({ keys: [jwk] })) as unknown as typeof fetch;
  assert.equal(await verifyAccessJwt(await sign(good), NOW, fetcher), "cdrvietnam@gmail.com");
  assert.equal(await verifyAccessJwt(await sign({ ...good, aud: ["khac"] }), NOW, fetcher), null);
  assert.equal(await verifyAccessJwt(await sign({ ...good, iss: "https://evil.cloudflareaccess.com" }), NOW, fetcher), null);
  assert.equal(await verifyAccessJwt(await sign({ ...good, exp: NOW / 1000 - 1 }), NOW, fetcher), null);
  const forged = (await sign(good)).replace(/\.[^.]+$/, ".AAAA");
  assert.equal(await verifyAccessJwt(forged, NOW, fetcher), null);
  assert.equal(await verifyAccessJwt(null, NOW, fetcher), null);
});

test("Access xoay khóa: kid mới thì tải lại bộ khóa một lần", async () => {
  resetAccessKeyCache();
  const oldKey = await signer("old"), newKey = await signer("new");
  let calls = 0;
  const fetcher = (async () => { calls += 1; return Response.json({ keys: calls === 1 ? [oldKey.jwk] : [oldKey.jwk, newKey.jwk] }); }) as unknown as typeof fetch;
  assert.equal(await verifyAccessJwt(await oldKey.sign(good), NOW, fetcher), "cdrvietnam@gmail.com");
  assert.equal(await verifyAccessJwt(await newKey.sign(good), NOW, fetcher), "cdrvietnam@gmail.com");
  assert.equal(calls, 2);
});

test("lấy token từ tiêu đề Access hoặc cookie CF_Authorization; tiêu đề email trần không đủ", () => {
  assert.equal(accessTokenFrom(new Request("https://vinprint.vn/admin", { headers: { "cf-access-jwt-assertion": "a.b.c" } })), "a.b.c");
  assert.equal(accessTokenFrom(new Request("https://vinprint.vn/admin", { headers: { cookie: "x=1; CF_Authorization=d.e.f" } })), "d.e.f");
  assert.equal(accessTokenFrom(new Request("https://vinprint.vn/admin", { headers: { "cf-access-authenticated-user-email": "cdrvietnam@gmail.com" } })), null);
});
