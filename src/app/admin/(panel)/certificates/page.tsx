import RevokeButton from "@/components/admin/RevokeButton";
import { currentAdmin, hasRole } from "@/lib/admin-auth.server";
import { listRecords } from "@/lib/records.server";
import { getStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";

export default async function IssuedCertificatesPage() {
  const [user, records, store] = await Promise.all([
    currentAdmin(),
    listRecords(),
    getStore(),
  ]);
  const isSuper = user ? hasRole(user, "superadmin") : false;
  const issued = records
    .filter((r) => r.passed && r.certificateId)
    .sort((a, b) => b.takenAt.localeCompare(a.takenAt));

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Issued certificates</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Every certificate issued to a passing candidate. Revoking a certificate
        makes its verification code fail immediately, even though the signed
        PDF itself cannot be un-issued.
      </p>
      <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {["Certificate ID", "Name", "Course", "Marks", "Issued", "Status", "Actions"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {issued.map((r) => {
              const revoked = store.revokedCertificates.includes(r.certificateId);
              return (
                <tr key={r.certificateId} className="border-t border-slate-100 align-middle">
                  <td className="px-4 py-3 font-mono text-xs">{r.certificateId}</td>
                  <td className="px-4 py-3">
                    <span className="font-medium">{r.name}</span>
                    <span className="block text-xs text-slate-500">{r.organisation}</span>
                  </td>
                  <td className="px-4 py-3">{r.course}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{r.score}/{r.total} ({r.percent}%)</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {new Date(r.takenAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      revoked ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"
                    }`}>
                      {revoked ? "Revoked" : "Valid"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {isSuper ? (
                      <RevokeButton certificateId={r.certificateId} revoked={revoked} />
                    ) : (
                      <span className="text-xs text-slate-500">Superadmin only</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {!issued.length && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                  No certificates issued yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
