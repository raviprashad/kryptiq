import CertificationForm from "@/components/admin/CertificationForm";
import { currentAdmin, hasRole } from "@/lib/admin-auth.server";
import { getStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";

export default async function NewCertificationPage() {
  const [user, store] = await Promise.all([currentAdmin(), getStore()]);
  const readOnly = !user || !hasRole(user, "editor");
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">New certification</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Link the certification to a course — candidates earn it by passing that
        course&apos;s exam.
      </p>
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <CertificationForm
          courses={store.courses.map((c) => ({ slug: c.slug, title: c.title }))}
          readOnly={readOnly}
        />
      </div>
    </div>
  );
}
