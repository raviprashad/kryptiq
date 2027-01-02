import { NextResponse, type NextRequest } from "next/server";
import { adminSecretPath } from "@/lib/admin-path.server";

/**
 * Secret admin path routing.
 *
 * - ADMIN_SECRET_PATH unset: everything passes through untouched
 *   (panel at /admin, as before).
 * - Set to e.g. "console-7f3ka9":
 *     /console-7f3ka9/...      -> rewritten to /admin/...
 *     /console-7f3ka9/api/...  -> rewritten to /api/admin/...
 *     /admin/... and /api/admin/... -> 404 (panel is not guessable)
 */
export function proxy(request: NextRequest) {
  const secret = adminSecretPath();
  if (!secret) return NextResponse.next();

  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/") ||
      pathname === "/api/admin" || pathname.startsWith("/api/admin/")) {
    return new NextResponse("Not found", { status: 404 });
  }

  const prefix = `/${secret}`;
  if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
    const rest = pathname.slice(prefix.length); // "" or "/..."
    const url = request.nextUrl.clone();
    if (rest === "/api" || rest.startsWith("/api/")) {
      url.pathname = `/api/admin${rest.slice("/api".length)}`;
    } else {
      url.pathname = `/admin${rest}`;
    }
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
