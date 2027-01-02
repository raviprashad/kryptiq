import Link from "next/link";
import { notFound } from "next/navigation";
import CourseForm from "@/components/admin/CourseForm";
import { currentAdmin, hasRole } from "@/lib/admin-auth.server";
import { getStore } from "@/lib/store.server";
import { adminBasePath } from "@/lib/admin-path.server";

export const dynamic = "force-dynamic";

export default async function EditCoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, store] = await Promise.all([currentAdmin(), getStore()]);
  const course = store.courses.find((c) => c.slug === slug);
  if (!course) notFound();
  const readOnly = !user || !hasRole(user, "editor");
  return (
    <div>
      <Link href={`${adminBasePath()}/courses`} className="text-sm text-slate-600 underline underline-offset-4">
        ← All courses
      </Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">{course.title}</h1>
      <p className="mt-2 text-slate-600">
        Edit details, modules, quizzes and exam questions. Saving updates the
        public site immediately.
      </p>
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <CourseForm initial={course} readOnly={readOnly} />
      </div>
    </div>
  );
}
