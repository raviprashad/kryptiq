import { redirect } from "next/navigation";
import EnquiriesManager from "@/components/admin/EnquiriesManager";
import { currentAdmin, hasRole } from "@/lib/admin-auth.server";
import { adminBasePath } from "@/lib/admin-path.server";
import { getStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const user = await currentAdmin();
  if (!user || !hasRole(user, "editor")) redirect(adminBasePath());
  const store = await getStore();
  const enquiries = [...(store.enquiries ?? [])].reverse();
  const unread = enquiries.filter((e) => !e.read).length;
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Enquiries</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Messages sent from the public Contact form
        {unread ? ` — ${unread} unread` : ""}. Reply from the appropriate
        kryptiq mailbox; nothing is emailed automatically.
      </p>
      <div className="mt-8">
        <EnquiriesManager enquiries={enquiries} />
      </div>
    </div>
  );
}
