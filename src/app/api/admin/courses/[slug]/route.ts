import { guard, guardMutation, json, readJson } from "@/lib/admin-api.server";
import { validateCourseInput } from "@/lib/content-types";
import { audit, getStore, updateStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { response } = await guard("viewer");
  if (response) return response;
  const { slug } = await params;
  const store = await getStore();
  const course = store.courses.find((c) => c.slug === slug);
  if (!course) return json({ error: "Course not found." }, 404);
  return json({ course });
}

export async function PUT(request: Request, { params }: Params) {
  const { user, response } = await guardMutation(request, "editor");
  if (response) return response;
  const { slug } = await params;
  const body = await readJson(request);
  try {
    const updated = await updateStore((store) => {
      const index = store.courses.findIndex((c) => c.slug === slug);
      if (index === -1) throw Object.assign(new Error("not-found"), { notFound: true });
      const { course, errors } = validateCourseInput(
        body,
        store.courses.map((c) => c.slug),
        slug,
      );
      if (!course) throw Object.assign(new Error("validation"), { errors });
      const existing = store.courses[index];
      const full = {
        ...course,
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: new Date().toISOString(),
      };
      store.courses[index] = full;
      // Keep linked certifications pointing at the course if the slug changed.
      if (full.slug !== slug) {
        for (const cert of store.certifications) {
          if (cert.courseSlug === slug) cert.courseSlug = full.slug;
        }
      }
      audit(store, user.username, "course.update", `${full.title} (${full.slug}, ${full.status})`);
      return full;
    });
    return json({ course: updated });
  } catch (error) {
    const e = error as { errors?: string[]; notFound?: boolean };
    if (e.notFound) return json({ error: "Course not found." }, 404);
    if (e.errors) return json({ error: "Please fix the following:", errors: e.errors }, 422);
    throw error;
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const { user, response } = await guardMutation(request, "editor");
  if (response) return response;
  const { slug } = await params;
  try {
    await updateStore((store) => {
      const index = store.courses.findIndex((c) => c.slug === slug);
      if (index === -1) throw Object.assign(new Error("not-found"), { notFound: true });
      const [removed] = store.courses.splice(index, 1);
      audit(store, user.username, "course.delete", `${removed.title} (${removed.slug})`);
    });
    return json({ ok: true });
  } catch (error) {
    if ((error as { notFound?: boolean }).notFound)
      return json({ error: "Course not found." }, 404);
    throw error;
  }
}
