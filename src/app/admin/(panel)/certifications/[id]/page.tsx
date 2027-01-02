import Link from "next/link";
import { notFound } from "next/navigation";
import CertificationForm from "@/components/admin/CertificationForm";
import { currentAdmin, hasRole } from "@/lib/admin-auth.server";
import { getStore } from "@/lib/store.server";
import { adminBasePath } from "@/lib/admin-path.server";

export const dynamic = "force-dynamic";

export default async function EditCertificationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [user, store] = await Promise.all([currentAdmin(), getStore()]);
  const cert = store.certifications.find((c) => c.id === id);
  if (!cert) notFound();
  const readOnly = !user || !hasRole(user, "editor");
  return (
    <div>
      <Link href={`${adminBasePath()}/certifications`} className="text-sm text-slate-600 underline underline-offset-4">
        ← All certifications
      </Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">{cert.title}</h1>
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <CertificationForm
          initial={cert}
          courses={store.courses.map((c) => ({ slug: c.slug, title: c.title }))}
          readOnly={readOnly}
        />
      </div>
    </div>
  );
}
