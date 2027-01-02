import Link from "next/link";
import { currentAdmin, hasRole } from "@/lib/admin-auth.server";
import { getStore } from "@/lib/store.server";
import { adminBasePath } from "@/lib/admin-path.server";

export const dynamic = "force-dynamic";

export default async function AdminCertificationsPage() {
  const [user, store] = await Promise.all([currentAdmin(), getStore()]);
  const canEdit = user ? hasRole(user, "editor") : false;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Certifications</h1>
          <p className="mt-2 text-slate-600">
            Published certifications appear on the public Certifications page.
          </p>
        </div>
        {canEdit && (
          <Link href={`${adminBasePath()}/certifications/new`} className="rounded-full bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90">
            + New certification
          </Link>
        )}
      </div>
      <div className="mt-8 space-y-4">
        {store.certifications.map((cert) => {
          const course = store.courses.find((c) => c.slug === cert.courseSlug);
          return (
            <article key={cert.id} className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">{cert.title}</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Linked course: {course?.title ?? cert.courseSlug} · Validity: {cert.validity}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  cert.status === "published"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}>
                  {cert.status}
                </span>
              </div>
              {cert.description && (
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">{cert.description}</p>
              )}
              <Link href={`${adminBasePath()}/certifications/${cert.id}`} className="mt-4 inline-block text-sm font-medium text-brand-blue underline underline-offset-4">
                {canEdit ? "Edit certification" : "View certification"}
              </Link>
            </article>
          );
        })}
        {!store.certifications.length && (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            No certifications yet. Create the first one.
          </p>
        )}
      </div>
    </div>
  );
}
