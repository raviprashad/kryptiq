/**
 * Admin base-path helpers shared by client components.
 *
 * The panel normally lives at /admin. When ADMIN_SECRET_PATH is set on the
 * server (see src/proxy.ts), the same pages are served under
 * /<secret>/... and /admin returns 404. Client code cannot read that env
 * var, so it derives the base from the current URL instead: the first path
 * segment is the base ("/admin" or "/<secret>").
 */

export function adminBaseFromPathname(pathname: string): string {
  const first = pathname.split("/").filter(Boolean)[0];
  return first ? `/${first}` : "/admin";
}

/**
 * Map an internal "/api/admin/..." URL to the URL that works from the
 * current page. Under the secret path the API is only reachable as
 * /<secret>/api/... (the proxy rewrites it and blocks /api/admin).
 */
export function adminApiUrl(url: string, pathname: string): string {
  const base = adminBaseFromPathname(pathname);
  if (base === "/admin") return url;
  return url.replace(/^\/api\/admin(?=\/|$|\?)/, `${base}/api`);
}
