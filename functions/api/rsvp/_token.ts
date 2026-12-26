const encoder = new TextEncoder();
const decoder = new TextDecoder();
const tokenLifetimeSeconds = 30 * 60;
const isId = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value > 0 && value <= 2147483647;

function base64url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeBase64url(value: string) {
  return Uint8Array.from(
    atob(value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=")),
    (character) => character.charCodeAt(0),
  );
}

function signingKey(secret: string) {
  return crypto.subtle.importKey(
    "raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" },
    false, ["sign", "verify"],
  );
}

export async function issueInvitationToken(secret: string, id: number) {
  const payload = base64url(encoder.encode(JSON.stringify({
    id,
    exp: Math.floor(Date.now() / 1000) + tokenLifetimeSeconds,
  })));
  const signature = await crypto.subtle.sign(
    "HMAC", await signingKey(secret), encoder.encode(payload),
  );
  return payload + "." + base64url(new Uint8Array(signature));
}

export async function readInvitationToken(secret: string, token: unknown): Promise<number | null> {
  if (typeof token !== "string" || token.length > 512 ||
    !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)) return null;
  try {
    const [payload, signature] = token.split(".");
    const valid = await crypto.subtle.verify(
      "HMAC", await signingKey(secret),
      decodeBase64url(signature), encoder.encode(payload),
    );
    if (!valid) return null;
    const data = JSON.parse(decoder.decode(decodeBase64url(payload)));
    if (!isId(data.id) || !Number.isSafeInteger(data.exp) ||
      data.exp <= Math.floor(Date.now() / 1000)) return null;
    return data.id;
  } catch {
    return null;
  }
}
