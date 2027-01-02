import { hashPassword } from "@/lib/admin-auth.server";
import { guardMutation, json, readJson } from "@/lib/admin-api.server";
import type { Role } from "@/lib/content-types";
import { audit, updateStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Params = { params: Promise<{ username: string }> };

/** Update role / disabled flag / password. Superadmin only. */
export async function PUT(request: Request, { params }: Params) {
  const { user, response } = await guardMutation(request, "superadmin");
  if (response) return response;
  const { username } = await params;
  if (username === "admin")
    return json({ error: "The bootstrap admin is managed via the ADMIN_PASSWORD environment variable." }, 422);
  const body = (await readJson(request)) as {
    role?: unknown;
    disabled?: unknown;
    password?: unknown;
  } | null;
  const password = typeof body?.password === "string" ? body.password : "";
  if (password && password.length < 10)
    return json({ error: "Password must be at least 10 characters." }, 422);
  try {
    const updated = await updateStore((store) => {
      const target = store.users.find((u) => u.username === username);
      if (!target) throw Object.assign(new Error("not-found"), { notFound: true });
      const changes: string[] = [];
      if (body?.role === "superadmin" || body?.role === "editor" || body?.role === "viewer") {
        target.role = body.role as Role;
        changes.push(`role=${target.role}`);
      }
      if (typeof body?.disabled === "boolean") {
        target.disabled = body.disabled;
        changes.push(body.disabled ? "disabled" : "enabled");
      }
      if (password) {
        target.passwordHash = hashPassword(password);
        changes.push("password reset");
      }
      audit(store, user.username, "user.update", `${username}: ${changes.join(", ") || "no change"}`);
      return {
        username: target.username,
        role: target.role,
        disabled: target.disabled,
        createdAt: target.createdAt,
      };
    });
    return json({ user: updated });
  } catch (error) {
    if ((error as { notFound?: boolean }).notFound) return json({ error: "User not found." }, 404);
    throw error;
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const { user, response } = await guardMutation(request, "superadmin");
  if (response) return response;
  const { username } = await params;
  if (username === "admin")
    return json({ error: "The bootstrap admin cannot be deleted." }, 422);
  try {
    await updateStore((store) => {
      const index = store.users.findIndex((u) => u.username === username);
      if (index === -1) throw Object.assign(new Error("not-found"), { notFound: true });
      store.users.splice(index, 1);
      audit(store, user.username, "user.delete", username);
    });
    return json({ ok: true });
  } catch (error) {
    if ((error as { notFound?: boolean }).notFound) return json({ error: "User not found." }, 404);
    throw error;
  }
}
