import { redirect } from "next/navigation";
import UsersManager from "@/components/admin/UsersManager";
import { currentAdmin, hasRole } from "@/lib/admin-auth.server";
import { getStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const user = await currentAdmin();
  if (!user || !hasRole(user, "superadmin")) redirect("/admin");
  const store = await getStore();
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Admin users</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Roles: <strong>superadmin</strong> can do everything, including users and
        certificate revocation; <strong>editor</strong> manages courses,
        certifications and site settings; <strong>viewer</strong> is read-only.
        The bootstrap <code>admin</code> account always works with the
        ADMIN_PASSWORD environment variable.
      </p>
      <div className="mt-8">
        <UsersManager
          users={[
            { username: "admin", role: "superadmin", disabled: false, createdAt: "", bootstrap: true },
            ...store.users.map((u) => ({
              username: u.username,
              role: u.role,
              disabled: u.disabled,
              createdAt: u.createdAt,
            })),
          ]}
        />
      </div>
    </div>
  );
}
