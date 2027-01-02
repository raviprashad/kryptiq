import { hashPassword } from "@/lib/admin-auth.server";
import { guard, guardMutation, json, readJson } from "@/lib/admin-api.server";
import { USERNAME_RE, type Role } from "@/lib/content-types";
import { audit, getStore, updateStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const publicUser = (u: {
  username: string;
  role: Role;
  disabled: boolean;
  createdAt: string;
  totpSecretEnc?: string;
}) => ({
  username: u.username,
  role: u.role,
  disabled: u.disabled,
  createdAt: u.createdAt,
  totpEnabled: Boolean(u.totpSecretEnc),
});

export async function GET() {
  const { response } = await guard("superadmin");
  if (response) return response;
  const store = await getStore();
  return json({
    users: [
      {
        username: "admin",
        role: "superadmin" as Role,
        disabled: false,
        createdAt: "",
        bootstrap: true,
        totpEnabled: Boolean(store.bootstrapTotp?.secretEnc),
      },
      ...store.users.map(publicUser),
    ],
  });
}

export async function POST(request: Request) {
  const { user, response } = await guardMutation(request, "superadmin");
  if (response) return response;
  const body = (await readJson(request)) as {
    username?: unknown;
    password?: unknown;
    role?: unknown;
  } | null;
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const role: Role =
    body?.role === "superadmin" || body?.role === "editor" ? body.role : "viewer";
  const errors: string[] = [];
  if (!USERNAME_RE.test(username))
    errors.push("Username must be 3–40 characters: letters, numbers, dot, dash or underscore.");
  if (username.toLowerCase() === "admin")
    errors.push('"admin" is reserved for the bootstrap superadmin.');
  if (password.length < 10) errors.push("Password must be at least 10 characters.");
  if (errors.length) return json({ error: "Please fix the following:", errors }, 422);

  try {
    const created = await updateStore((store) => {
      if (store.users.some((u) => u.username.toLowerCase() === username.toLowerCase()))
        throw Object.assign(new Error("validation"), {
          errors: [`User "${username}" already exists.`],
        });
      const full = {
        username,
        role,
        passwordHash: hashPassword(password),
        disabled: false,
        createdAt: new Date().toISOString(),
      };
      store.users.push(full);
      audit(store, user.username, "user.create", `${username} (${role})`);
      return publicUser(full);
    });
    return json({ user: created }, 201);
  } catch (error) {
    const errs = (error as { errors?: string[] }).errors;
    if (errs) return json({ error: "Please fix the following:", errors: errs }, 422);
    throw error;
  }
}
