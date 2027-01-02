import Link from "next/link";
import { participantStats } from "@/lib/participants.server";
import { getStore } from "@/lib/store.server";
import { currentAdmin, totpEnabled } from "@/lib/admin-auth.server";
import { adminBasePath } from "@/lib/admin-path.server";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [stats, store, me] = await Promise.all([
    participantStats(),
    getStore(),
    currentAdmin(),
  ]);
  const unreadEnquiries = (store.enquiries ?? []).filter((e) => !e.read).length;
  const myTotpOn = me ? await totpEnabled(me.username) : true;
  const cards = [
    { label: "Total attempts", value: stats.totalAttempts },
    { label: "Unique participants", value: stats.uniqueParticipants },
    { label: "Passed", value: stats.passed },
    { label: "Failed", value: stats.failed },
    { label: "Pass rate", value: `${stats.passPercent}%` },
    { label: "Certificates issued", value: stats.certificatesIssued },
    { label: "Courses", value: store.courses.length },
    { label: "Certifications", value: store.certifications.length },
    { label: "Unread enquiries", value: unreadEnquiries },
  ];
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
      <p className="mt-2 text-slate-600">
        Participants, courses and certifications for kryptiq — all in one place.
      </p>
      {!myTotpOn && (
        <p className="mt-6 rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900" role="alert">
          <strong>Protect this account:</strong> 2-step verification is off for{" "}
          {me?.username}. Turn it on under{" "}
          <Link href={`${adminBasePath()}/security`} className="font-semibold underline underline-offset-4">
            Security / 2FA
          </Link>{" "}
          so a leaked password alone cannot open this panel.
        </p>
      )}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-3xl font-semibold">{card.value}</p>
            <p className="mt-1 text-sm text-slate-500">{card.label}</p>
          </div>
        ))}
      </div>

      <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold">Recent attempts</h2>
          <Link href={`${adminBasePath()}/participants`} className="text-sm font-medium text-brand-blue underline underline-offset-4">
            View all participants
          </Link>
        </div>
        {stats.recent.length ? (
          <ul className="mt-4 divide-y divide-slate-100">
            {stats.recent.map((r, i) => (
              <li key={`${r.takenAt}-${i}`} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span>
                  <strong>{r.name}</strong>{" "}
                  <span className="text-slate-500">· {r.course} · {r.organisation}</span>
                </span>
                <span className="flex items-center gap-3">
                  <span>{r.score}/{r.total} ({r.percent}%)</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    r.passed ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                  }`}>
                    {r.passed ? "Passed" : "Failed"}
                  </span>
                  <span className="text-slate-500">
                    {new Date(r.takenAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-slate-500">
            No exam attempts yet. They will appear here as people take a test.
          </p>
        )}
      </section>
    </div>
  );
}
