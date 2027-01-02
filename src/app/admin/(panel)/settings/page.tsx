import SettingsForm from "@/components/admin/SettingsForm";
import { currentAdmin, hasRole } from "@/lib/admin-auth.server";
import { getStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [user, store] = await Promise.all([currentAdmin(), getStore()]);
  const readOnly = !user || !hasRole(user, "editor");
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Site settings</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Control the Products and Services sections. Keep a section on Coming
        soon, or switch it Live and write its page text. (Careers and Contact
        are live pages now.)
      </p>
      <div className="mt-8">
        <SettingsForm initial={store.settings} readOnly={readOnly} />
      </div>
    </div>
  );
}
