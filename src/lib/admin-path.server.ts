/**
 * Secret admin path. SERVER ONLY.
 *
 * When ADMIN_SECRET_PATH is set (e.g. "console-7f3ka9"), the admin panel
 * is served under /<value>/... and /admin (plus /api/admin) returns 404 —
 * see src/proxy.ts. When it is unset, the panel stays at /admin exactly as
 * before, so existing deployments are unchanged until the owner opts in.
 *
 * This hides the login page from guesswork/scanners; it is not a
 * substitute for a strong password + 2-step verification.
 */

const RESERVED = new Set([
  "admin", "api", "about", "careers", "certifications", "contact",
  "courses", "faq", "insights", "privacy", "products", "register-interest",
  "security", "services", "terms", "verify",
]);

export function adminSecretPath(): string | null {
  const raw = process.env.ADMIN_SECRET_PATH?.trim().replace(/^\/+|\/+$/g, "");
  if (!raw) return null;
  if (!/^[a-z0-9][a-z0-9-]{2,60}$/.test(raw) || RESERVED.has(raw)) {
    console.warn(
      "[kryptiq] WARNING: ADMIN_SECRET_PATH is invalid or reserved; " +
        "ignoring it (admin stays at /admin). Use 3-61 chars: lowercase " +
        "letters, numbers and hyphens, e.g. console-7f3ka9.",
    );
    return null;
  }
  return raw;
}

/** Base path for admin links/redirects in server components. */
export function adminBasePath(): string {
  const secret = adminSecretPath();
  return secret ? `/${secret}` : "/admin";
}
