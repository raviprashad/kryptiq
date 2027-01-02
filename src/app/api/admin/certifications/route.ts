import { randomUUID } from "node:crypto";
import { guard, guardMutation, json, readJson } from "@/lib/admin-api.server";
import { validateCertificationInput } from "@/lib/content-types";
import { audit, getStore, updateStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const { response } = await guard("viewer");
  if (response) return response;
  const store = await getStore();
  return json({ certifications: store.certifications, revokedCertificates: store.revokedCertificates });
}

export async function POST(request: Request) {
  const { user, response } = await guardMutation(request, "editor");
  if (response) return response;
  const body = await readJson(request);
  try {
    const created = await updateStore((store) => {
      const { certification, errors } = validateCertificationInput(
        body,
        store.courses.map((c) => c.slug),
        store.certifications.map((c) => c.slug),
      );
      if (!certification) throw Object.assign(new Error("validation"), { errors });
      const now = new Date().toISOString();
      const full = { ...certification, id: randomUUID(), createdAt: now, updatedAt: now };
      store.certifications.push(full);
      audit(store, user.username, "certification.create", `${full.title} (${full.slug}, ${full.status})`);
      return full;
    });
    return json({ certification: created }, 201);
  } catch (error) {
    const errors = (error as { errors?: string[] }).errors;
    if (errors) return json({ error: "Please fix the following:", errors }, 422);
    throw error;
  }
}
