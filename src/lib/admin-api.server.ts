import { NextResponse } from "next/server";
import {
  currentAdmin,
  hasRole,
  originAllowed,
  type SessionUser,
} from "@/lib/admin-auth.server";
import type { Role } from "@/lib/content-types";

export const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

type Guard =
  | { user: SessionUser; response?: undefined }
  | { user?: undefined; response: NextResponse };

/** Require a signed-in admin with at least `min` role. */
export async function guard(min: Role): Promise<Guard> {
  const user = await currentAdmin();
  if (!user) return { response: json({ error: "Not signed in." }, 401) };
  if (!hasRole(user, min))
    return { response: json({ error: "Your role does not allow this action." }, 403) };
  return { user };
}

/** Guard + CSRF/origin check for mutations. */
export async function guardMutation(request: Request, min: Role): Promise<Guard> {
  if (!originAllowed(request))
    return { response: json({ error: "Cross-origin request rejected." }, 403) };
  return guard(min);
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
