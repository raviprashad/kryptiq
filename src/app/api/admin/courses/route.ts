import { randomUUID } from "node:crypto";
import { guard, guardMutation, json, readJson } from "@/lib/admin-api.server";
import { validateCourseInput } from "@/lib/content-types";
import { audit, getStore, updateStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const { response } = await guard("viewer");
  if (response) return response;
  const store = await getStore();
  return json({ courses: store.courses });
}

export async function POST(request: Request) {
  const { user, response } = await guardMutation(request, "editor");
  if (response) return response;
  const body = await readJson(request);
  try {
    const created = await updateStore((store) => {
      const { course, errors } = validateCourseInput(body, store.courses.map((c) => c.slug));
      if (!course) throw Object.assign(new Error("validation"), { errors });
      const now = new Date().toISOString();
      const full = { ...course, id: randomUUID(), createdAt: now, updatedAt: now };
      store.courses.push(full);
      audit(store, user.username, "course.create", `${full.title} (${full.slug}, ${full.status})`);
      return full;
    });
    return json({ course: created }, 201);
  } catch (error) {
    const errors = (error as { errors?: string[] }).errors;
    if (errors) return json({ error: "Please fix the following:", errors }, 422);
    throw error;
  }
}
