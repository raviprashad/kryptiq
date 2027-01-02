import { NextResponse } from "next/server";
import { SESSION_COOKIE, originAllowed } from "@/lib/admin-auth.server";
import { json } from "@/lib/admin-api.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!originAllowed(request)) return json({ error: "Cross-origin request rejected." }, 403);
  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure:
      request.headers.get("x-forwarded-proto") === "https" ||
      new URL(request.url).protocol === "https:",
    path: "/",
    maxAge: 0,
  });
  return response;
}
