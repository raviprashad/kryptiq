import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getStore } from "@/lib/store.server";
import type { Role, Store, TotpState } from "@/lib/content-types";
import { decryptSecret, verifyTotp } from "@/lib/totp.server";

/**
 * Admin authentication. SERVER ONLY.
 *
 * Bootstrap superadmin: username "admin", password = ADMIN_PASSWORD env.
 * Additional users live in the store with scrypt-hashed passwords and a
 * role (superadmin / editor / viewer). Sessions are HMAC-signed, httpOnly
 * cookies; the role is re-checked against the store on every request, so
 * disabling a user or changing a role takes effect immediately.
 */

export const SESSION_COOKIE = "kryptiq_admin_session";
const SESSION_TTL_SECONDS = 12 * 60 * 60;

export type SessionUser = { username: string; role: Role };

const ROLE_RANK: Record<Role, number> = { viewer: 1, editor: 2, superadmin: 3 };
export const hasRole = (user: SessionUser, min: Role) =>
  ROLE_RANK[user.role] >= ROLE_RANK[min];

function sessionSecret(): string {
  const value =
    process.env.ADMIN_SESSION_SECRET ??
    process.env.CERTIFICATE_SIGNING_SECRET ??
    process.env.ADMIN_PASSWORD;
  if (value && value.length >= 8) return value;
  if (process.env.NODE_ENV === "production") {
    console.warn(
      "[kryptiq] WARNING: no ADMIN_SESSION_SECRET / CERTIFICATE_SIGNING_SECRET / " +
        "ADMIN_PASSWORD set; admin sessions use a public development fallback.",
    );
  }
  return "kryptiq-dev-admin-session-secret";
}

const hash = (value: string) => createHash("sha256").update(value).digest();
const safeEqual = (a: string, b: string) => timingSafeEqual(hash(a), hash(b));

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, 64);
  return `scrypt:${salt.toString("hex")}:${derived.toString("hex")}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [scheme, saltHex, hashHex] = stored.split(":");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const derived = scryptSync(password, Buffer.from(saltHex, "hex"), 64);
  const expected = Buffer.from(hashHex, "hex");
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

export function createSessionToken(user: SessionUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      u: user.username,
      r: user.role,
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    }),
    "utf8",
  ).toString("base64url");
  const sig = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function parseSessionToken(token: string | undefined): SessionUser | null {
  if (!token || token.length > 2000) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  if (!safeEqual(sig, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      u?: unknown;
      r?: unknown;
      exp?: unknown;
    };
    if (typeof data.u !== "string" || typeof data.exp !== "number") return null;
    if (data.exp < Math.floor(Date.now() / 1000)) return null;
    if (data.r !== "superadmin" && data.r !== "editor" && data.r !== "viewer") return null;
    return { username: data.u, role: data.r };
  } catch {
    return null;
  }
}

/** Resolve a session token to a current user (role/disabled re-checked). */
export async function resolveSession(token: string | undefined): Promise<SessionUser | null> {
  const parsed = parseSessionToken(token);
  if (!parsed) return null;
  if (parsed.username === "admin") {
    return process.env.ADMIN_PASSWORD ? { username: "admin", role: "superadmin" } : null;
  }
  const store = await getStore();
  const user = store.users.find((u) => u.username === parsed.username);
  if (!user || user.disabled) return null;
  return { username: user.username, role: user.role };
}

/** Current admin user from the request cookie (pages + route handlers). */
export async function currentAdmin(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  return resolveSession(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function checkCredentials(
  username: string,
  password: string,
): Promise<SessionUser | null> {
  if (username === "admin") {
    const expected = process.env.ADMIN_PASSWORD;
    if (expected && safeEqual(password, expected))
      return { username: "admin", role: "superadmin" };
    return null;
  }
  const store = await getStore();
  const user = store.users.find((u) => u.username === username);
  if (!user || user.disabled) return null;
  return verifyPassword(password, user.passwordHash)
    ? { username: user.username, role: user.role }
    : null;
}

// --- Login rate limiting (per instance; resets on redeploy) ---
const attempts = new Map<string, { fails: number; lockedUntil: number }>();
const MAX_FAILS = 5;
const LOCK_MS = 30 * 60 * 1000;

export function loginLocked(key: string): boolean {
  const entry = attempts.get(key);
  return Boolean(entry && entry.lockedUntil > Date.now());
}

export function recordLoginFailure(key: string) {
  const entry = attempts.get(key) ?? { fails: 0, lockedUntil: 0 };
  entry.fails += 1;
  if (entry.fails >= MAX_FAILS) {
    entry.lockedUntil = Date.now() + LOCK_MS;
    entry.fails = 0;
  }
  attempts.set(key, entry);
}

export function recordLoginSuccess(key: string) {
  attempts.delete(key);
}

/** CSRF guard for admin mutations: reject cross-origin requests. */
export function originAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host === request.headers.get("host");
    } catch {
      return false;
    }
  }
  const site = request.headers.get("sec-fetch-site");
  return site === null || site === "same-origin" || site === "none";
}

/** 2-step verification state for an account (bootstrap admin or store user). */
export function totpStateFor(store: Store, username: string): TotpState {
  if (username === "admin") return store.bootstrapTotp ?? {};
  const user = store.users.find((u) => u.username === username);
  return user
    ? {
        secretEnc: user.totpSecretEnc,
        pendingEnc: user.totpPendingEnc,
        enabledAt: user.totpEnabledAt,
      }
    : {};
}

export function setTotpState(store: Store, username: string, state: TotpState) {
  if (username === "admin") {
    store.bootstrapTotp = state;
    return;
  }
  const user = store.users.find((u) => u.username === username);
  if (!user) return;
  user.totpSecretEnc = state.secretEnc;
  user.totpPendingEnc = state.pendingEnc;
  user.totpEnabledAt = state.enabledAt;
}

/**
 * After a correct password: "ok" (no 2FA, or code correct), "required"
 * (2FA on, no code supplied yet), or "invalid" (wrong code).
 */
export async function checkTotp(
  username: string,
  code: string,
): Promise<"ok" | "required" | "invalid"> {
  const store = await getStore();
  const secret = decryptSecret(totpStateFor(store, username).secretEnc);
  if (!secret) return "ok";
  if (!code) return "required";
  return verifyTotp(secret, code) ? "ok" : "invalid";
}

export async function totpEnabled(username: string): Promise<boolean> {
  const store = await getStore();
  return Boolean(totpStateFor(store, username).secretEnc);
}
