import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  checkCredentials,
  createSessionToken,
  loginLocked,
  originAllowed,
  recordLoginFailure,
  recordLoginSuccess,
} from "@/lib/admin-auth.server";
import { audit, updateStore } from "@/lib/store.server";
import { json, readJson } from "@/lib/admin-api.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!originAllowed(request)) return json({ error: "Cross-origin request rejected." }, 403);
  const body = (await readJson(request)) as { username?: unknown; password?: unknown } | null;
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!username || !password) return json({ error: "Enter username and password." }, 422);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const key = `${ip}:${username.toLowerCase()}`;
  if (loginLocked(key))
    return json({ error: "Too many failed attempts. Try again in 15 minutes." }, 429);

  const user = await checkCredentials(username, password);
  if (!user) {
    recordLoginFailure(key);
    return json({ error: "Invalid username or password." }, 401);
  }
  recordLoginSuccess(key);
  try {
    await updateStore((store) => audit(store, user.username, "login", "Signed in to admin panel"));
  } catch {
    // Audit failure must not block sign-in.
  }
  const response = NextResponse.json(
    { user },
    { headers: { "Cache-Control": "no-store" } },
  );
  response.cookies.set(SESSION_COOKIE, createSessionToken(user), {
    httpOnly: true,
    sameSite: "lax",
    secure:
      request.headers.get("x-forwarded-proto") === "https" ||
      new URL(request.url).protocol === "https:",
    path: "/",
    maxAge: 12 * 60 * 60,
  });
  return response;
}
