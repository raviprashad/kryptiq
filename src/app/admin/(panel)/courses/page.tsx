import Link from "next/link";
import { currentAdmin, hasRole } from "@/lib/admin-auth.server";
import { getStore } from "@/lib/store.server";
import { adminBasePath } from "@/lib/admin-path.server";

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  const [user, store] = await Promise.all([currentAdmin(), getStore()]);
  const canEdit = user ? hasRole(user, "editor") : false;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Courses</h1>
          <p className="mt-2 text-slate-600">
            Published courses appear on the public site immediately — no code edit needed.
          </p>
        </div>
        {canEdit && (
          <Link href={`${adminBasePath()}/courses/new`} className="rounded-full bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90">
            + New course
          </Link>
        )}
      </div>
      <div className="mt-8 space-y-4">
        {store.courses.map((course) => (
          <article key={course.id} className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{course.title}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  /courses/{course.slug} · {course.modules.length} modules ·{" "}
                  {course.examQuestions.length} exam questions · pass {course.passMarkPercent}%
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                course.status === "published"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}>
                {course.status}
              </span>
            </div>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">{course.summary}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
              <Link href={`${adminBasePath()}/courses/${course.slug}`} className="text-brand-blue underline underline-offset-4">
                {canEdit ? "Edit course, modules & exam" : "View course"}
              </Link>
              {course.status === "published" && (
                <Link href={`/courses/${course.slug}`} className="text-slate-600 underline underline-offset-4">
                  View public page
                </Link>
              )}
            </div>
          </article>
        ))}
        {!store.courses.length && (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            No courses yet. Create the first one.
          </p>
        )}
      </div>
    </div>
  );
}
