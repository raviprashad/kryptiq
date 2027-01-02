import { guard, guardMutation, json, readJson } from "@/lib/admin-api.server";
import { validateCertificationInput } from "@/lib/content-types";
import { audit, getStore, updateStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { response } = await guard("viewer");
  if (response) return response;
  const { id } = await params;
  const store = await getStore();
  const certification = store.certifications.find((c) => c.id === id);
  if (!certification) return json({ error: "Certification not found." }, 404);
  return json({ certification });
}

export async function PUT(request: Request, { params }: Params) {
  const { user, response } = await guardMutation(request, "editor");
  if (response) return response;
  const { id } = await params;
  const body = await readJson(request);
  try {
    const updated = await updateStore((store) => {
      const index = store.certifications.findIndex((c) => c.id === id);
      if (index === -1) throw Object.assign(new Error("not-found"), { notFound: true });
      const existing = store.certifications[index];
      const { certification, errors } = validateCertificationInput(
        body,
        store.courses.map((c) => c.slug),
        store.certifications.map((c) => c.slug),
        existing.slug,
      );
      if (!certification) throw Object.assign(new Error("validation"), { errors });
      const full = {
        ...certification,
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: new Date().toISOString(),
      };
      store.certifications[index] = full;
      audit(store, user.username, "certification.update", `${full.title} (${full.slug}, ${full.status})`);
      return full;
    });
    return json({ certification: updated });
  } catch (error) {
    const e = error as { errors?: string[]; notFound?: boolean };
    if (e.notFound) return json({ error: "Certification not found." }, 404);
    if (e.errors) return json({ error: "Please fix the following:", errors: e.errors }, 422);
    throw error;
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const { user, response } = await guardMutation(request, "editor");
  if (response) return response;
  const { id } = await params;
  try {
    await updateStore((store) => {
      const index = store.certifications.findIndex((c) => c.id === id);
      if (index === -1) throw Object.assign(new Error("not-found"), { notFound: true });
      const [removed] = store.certifications.splice(index, 1);
      audit(store, user.username, "certification.delete", `${removed.title} (${removed.slug})`);
    });
    return json({ ok: true });
  } catch (error) {
    if ((error as { notFound?: boolean }).notFound)
      return json({ error: "Certification not found." }, 404);
    throw error;
  }
}
