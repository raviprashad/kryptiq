import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

/**
 * Certificate signing. SERVER ONLY.
 *
 * A certificate token is `base64url(payload).base64url(hmac)` where the
 * payload contains only what is printed on the certificate (name,
 * organisation/college, marks, date, certificate ID) — never email or
 * contact number. Anyone can verify a token at /verify; nobody can forge
 * one without CERTIFICATE_SIGNING_SECRET.
 */

export type CertificatePayload = {
  v: 1;
  id: string;
  name: string;
  organisation: string;
  course: string;
  score: number;
  total: number;
  percent: number;
  date: string; // ISO date (yyyy-mm-dd)
  /** Expiry ISO date (yyyy-mm-dd). Absent on certificates issued before
   * expiry existed — those verify as "no expiry". */
  expires?: string;
};

/** Add whole months to an ISO date, clamping the day (31 Jan + 1mo -> 28 Feb). */
export function addMonths(isoDate: string, months: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate();
  target.setUTCDate(Math.min(d, lastDay));
  return target.toISOString().slice(0, 10);
}

export function isExpired(payload: CertificatePayload, today = new Date()): boolean {
  if (!payload.expires) return false;
  return today.toISOString().slice(0, 10) > payload.expires;
}

const DEV_FALLBACK_SECRET = "kryptiq-dev-only-certificate-secret-change-me";

export function usingDevSecret(): boolean {
  return !process.env.CERTIFICATE_SIGNING_SECRET;
}

function secret(): string {
  const value = process.env.CERTIFICATE_SIGNING_SECRET;
  if (value && value.length >= 16) return value;
  if (process.env.NODE_ENV === "production") {
    // Still function, but make the misconfiguration loud in server logs.
    console.warn(
      "[kryptiq] WARNING: CERTIFICATE_SIGNING_SECRET is not set (or too short). " +
        "Certificates are being signed with the public development fallback and " +
        "can be forged. Set a long random secret in production.",
    );
  }
  return DEV_FALLBACK_SECRET;
}

function sign(payloadB64: string): string {
  return createHmac("sha256", secret()).update(payloadB64).digest("base64url");
}

export function issueCertificate(input: {
  name: string;
  organisation: string;
  course: string;
  score: number;
  total: number;
  /** Validity in months from issue; 0/undefined = no expiry. */
  validityMonths?: number;
}): { payload: CertificatePayload; token: string } {
  const issued = new Date().toISOString().slice(0, 10);
  const payload: CertificatePayload = {
    v: 1,
    id: `KRY-${randomUUID().slice(0, 8).toUpperCase()}`,
    name: input.name,
    organisation: input.organisation,
    course: input.course,
    score: input.score,
    total: input.total,
    percent: Math.round((input.score / input.total) * 100),
    date: issued,
    ...(input.validityMonths && input.validityMonths > 0
      ? { expires: addMonths(issued, input.validityMonths) }
      : {}),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  return { payload, token: `${payloadB64}.${sign(payloadB64)}` };
}

export function verifyCertificateToken(
  token: string,
): CertificatePayload | null {
  if (typeof token !== "string" || token.length > 4000) return null;
  const parts = token.trim().split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, signature] = parts;
  const expected = sign(payloadB64);
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return null;
  }
  try {
    const payload = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as CertificatePayload;
    if (
      payload.v !== 1 ||
      typeof payload.id !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.organisation !== "string" ||
      typeof payload.course !== "string" ||
      typeof payload.score !== "number" ||
      typeof payload.total !== "number" ||
      typeof payload.percent !== "number" ||
      typeof payload.date !== "string" ||
      (payload.expires !== undefined && typeof payload.expires !== "string")
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
