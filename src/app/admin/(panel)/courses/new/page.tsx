import CourseForm from "@/components/admin/CourseForm";
import { currentAdmin, hasRole } from "@/lib/admin-auth.server";

export const dynamic = "force-dynamic";

export default async function NewCoursePage() {
  const user = await currentAdmin();
  const readOnly = !user || !hasRole(user, "editor");
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">New course</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Fill the details, write modules and exam questions (templates are
        pre-filled), then publish. The course, its modules and its exam go
        live on the public site as soon as you save with status Published.
      </p>
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <CourseForm readOnly={readOnly} />
      </div>
    </div>
  );
}
