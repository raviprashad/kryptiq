import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

/**
 * TOTP 2-step verification (RFC 6238, SHA-1, 30s step, 6 digits) for admin
 * accounts. SERVER ONLY. Secrets are stored AES-256-GCM encrypted with a key
 * derived from the admin session secret, so a leaked store/DB dump does not
 * directly reveal usable 2FA secrets.
 */

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(buf: Buffer): string {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += BASE32[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(text: string): Buffer {
  const clean = text.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const ch of clean) {
    value = (value << 5) | BASE32.indexOf(ch);
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

/** New random TOTP secret (base32, for authenticator apps). */
export function generateTotpSecret(): string {
  return base32Encode(randomBytes(20));
}

export function totpCode(secretBase32: string, atMs = Date.now()): string {
  const counter = Math.floor(atMs / 1000 / 30);
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac("sha1", base32Decode(secretBase32))
    .update(msg)
    .digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary =
    ((digest[offset] & 0x7f) << 24) |
    (digest[offset + 1] << 16) |
    (digest[offset + 2] << 8) |
    digest[offset + 3];
  return String(binary % 1_000_000).padStart(6, "0");
}

/** Verify a 6-digit code, allowing one step either side for clock drift. */
export function verifyTotp(secretBase32: string, code: string): boolean {
  const clean = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(clean)) return false;
  const now = Date.now();
  for (const drift of [-30_000, 0, 30_000]) {
    const expected = totpCode(secretBase32, now + drift);
    if (timingSafeEqual(Buffer.from(clean), Buffer.from(expected))) return true;
  }
  return false;
}

export function otpauthUrl(username: string, secretBase32: string): string {
  const label = encodeURIComponent(`kryptiq:${username}`);
  return (
    `otpauth://totp/${label}?secret=${secretBase32}` +
    `&issuer=kryptiq&algorithm=SHA1&digits=6&period=30`
  );
}

// --- Encryption at rest -------------------------------------------------

function encryptionKey(): Buffer {
  const material =
    process.env.ADMIN_SESSION_SECRET ??
    process.env.CERTIFICATE_SIGNING_SECRET ??
    process.env.ADMIN_PASSWORD ??
    "kryptiq-dev-admin-session-secret";
  return createHash("sha256").update(`kryptiq-totp:${material}`).digest();
}

export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `gcm:${iv.toString("base64url")}:${tag.toString("base64url")}:${enc.toString("base64url")}`;
}

export function decryptSecret(stored: string | undefined): string | null {
  if (!stored) return null;
  const [scheme, ivB64, tagB64, encB64] = stored.split(":");
  if (scheme !== "gcm" || !ivB64 || !tagB64 || !encB64) return null;
  try {
    const decipher = createDecipheriv(
      "aes-256-gcm",
      encryptionKey(),
      Buffer.from(ivB64, "base64url"),
    );
    decipher.setAuthTag(Buffer.from(tagB64, "base64url"));
    return Buffer.concat([
      decipher.update(Buffer.from(encB64, "base64url")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    return null;
  }
}
