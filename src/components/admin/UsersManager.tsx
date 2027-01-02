"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Role } from "@/lib/content-types";
import { DeleteButton, ErrorList, adminFetch, btnGhost, btnPrimary, inputClass, labelClass } from "./ui";

export type AdminUserView = {
  username: string;
  role: Role;
  disabled: boolean;
  createdAt: string;
  bootstrap?: boolean;
  totpEnabled?: boolean;
};

export default function UsersManager({ users }: { users: AdminUserView[] }) {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", password: "", role: "viewer" });
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function update(username: string, body: Record<string, unknown>) {
    setErrors([]);
    try {
      await adminFetch(`/api/admin/users/${encodeURIComponent(username)}`, {
        method: "PUT",
        body: JSON.stringify(body),
      });
      router.refresh();
    } catch (err) {
      setErrors((err as { errors?: string[] }).errors ?? ["Update failed."]);
    }
  }

  return (
    <div className="space-y-8">
      <ErrorList errors={errors} />
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {["Username", "Role", "Status", "2FA", "Actions"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.username} className="border-t border-slate-100 align-middle">
                <td className="px-4 py-3 font-medium">
                  {u.username}
                  {u.bootstrap && <span className="ml-2 text-xs text-slate-500">(bootstrap, password in env)</span>}
                </td>
                <td className="px-4 py-3">
                  {u.bootstrap ? (
                    u.role
                  ) : (
                    <select
                      aria-label={`Role for ${u.username}`}
                      value={u.role}
                      onChange={(e) => void update(u.username, { role: e.target.value })}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                    >
                      <option value="viewer">viewer</option>
                      <option value="editor">editor</option>
                      <option value="superadmin">superadmin</option>
                    </select>
                  )}
                </td>
                <td className="px-4 py-3">{u.disabled ? "Disabled" : "Active"}</td>
                <td className="px-4 py-3">
                  {u.totpEnabled ? (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">On</span>
                  ) : (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Off</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {u.totpEnabled && (
                    <button type="button" className={`${btnGhost} mr-2`}
                      onClick={() => {
                        if (window.confirm(`Reset 2-step verification for ${u.username}? They will sign in with password only until they re-enrol.`))
                          void update(u.username, { resetTotp: true });
                      }}>
                      Reset 2FA
                    </button>
                  )}
                  {!u.bootstrap && (
                    <span className="flex flex-wrap gap-2">
                      <button type="button" className={btnGhost}
                        onClick={() => void update(u.username, { disabled: !u.disabled })}>
                        {u.disabled ? "Enable" : "Disable"}
                      </button>
                      <button type="button" className={btnGhost}
                        onClick={() => {
                          const password = window.prompt(`New password for ${u.username} (min 10 characters):`);
                          if (password) void update(u.username, { password });
                        }}>
                        Reset password
                      </button>
                      <DeleteButton
                        url={`/api/admin/users/${encodeURIComponent(u.username)}`}
                        label="Delete"
                        confirmText={`Delete admin user “${u.username}”?`}
                      />
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form
        className="rounded-xl border border-slate-200 bg-slate-50 p-6"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErrors([]);
          try {
            await adminFetch("/api/admin/users", { method: "POST", body: JSON.stringify(form) });
            setForm({ username: "", password: "", role: "viewer" });
            router.refresh();
          } catch (err) {
            setErrors((err as { errors?: string[] }).errors ?? ["Could not create user."]);
          } finally {
            setBusy(false);
          }
        }}
      >
        <h2 className="text-base font-semibold">Add admin user</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="new-username" className={labelClass}>Username</label>
            <input id="new-username" required value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label htmlFor="new-password" className={labelClass}>Password (min 10 characters)</label>
            <input id="new-password" type="password" required value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label htmlFor="new-role" className={labelClass}>Role</label>
            <select id="new-role" value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputClass}>
              <option value="viewer">viewer — read only</option>
              <option value="editor">editor — manage content</option>
              <option value="superadmin">superadmin — everything</option>
            </select>
          </div>
        </div>
        <button type="submit" disabled={busy} className={`${btnPrimary} mt-5`}>
          {busy ? "Creating…" : "Create user"}
        </button>
      </form>
    </div>
  );
}
