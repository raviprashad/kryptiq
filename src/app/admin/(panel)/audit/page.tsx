import { redirect } from "next/navigation";
import { currentAdmin, hasRole } from "@/lib/admin-auth.server";
import { getStore } from "@/lib/store.server";
import { adminBasePath } from "@/lib/admin-path.server";

export const dynamic = "force-dynamic";

export default async function AuditPage() {
  const user = await currentAdmin();
  if (!user || !hasRole(user, "superadmin")) redirect(adminBasePath());
  const store = await getStore();
  const entries = [...store.audit].reverse();
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Audit log</h1>
      <p className="mt-2 text-slate-600">Admin sign-ins and changes, newest first (last 500 kept).</p>
      <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {["When", "Who", "Action", "Detail"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id} className="border-t border-slate-100">
                <td className="px-4 py-3 whitespace-nowrap">
                  {new Date(entry.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </td>
                <td className="px-4 py-3 font-medium">{entry.username}</td>
                <td className="px-4 py-3 font-mono text-xs">{entry.action}</td>
                <td className="px-4 py-3">{entry.detail}</td>
              </tr>
            ))}
            {!entries.length && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-slate-500">No admin activity yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
