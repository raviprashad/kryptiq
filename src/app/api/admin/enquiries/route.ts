import { guard, guardMutation, json, readJson } from "@/lib/admin-api.server";
import { audit, getStore, updateStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Contact-form enquiries. Editor and above (they contain personal data). */
export async function GET() {
  const { response } = await guard("editor");
  if (response) return response;
  const store = await getStore();
  return json({ enquiries: [...(store.enquiries ?? [])].reverse() });
}

/** Mark read/unread: { id, read } */
export async function PATCH(request: Request) {
  const { user, response } = await guardMutation(request, "editor");
  if (response) return response;
  const body = (await readJson(request)) as { id?: unknown; read?: unknown } | null;
  const id = typeof body?.id === "string" ? body.id : "";
  const read = body?.read !== false;
  try {
    const enquiry = await updateStore((store) => {
      const target = (store.enquiries ?? []).find((e) => e.id === id);
      if (!target) throw Object.assign(new Error("not-found"), { notFound: true });
      target.read = read;
      audit(store, user.username, "enquiry.read", `${target.email} (${read ? "read" : "unread"})`);
      return target;
    });
    return json({ enquiry });
  } catch (error) {
    if ((error as { notFound?: boolean }).notFound)
      return json({ error: "Enquiry not found." }, 404);
    throw error;
  }
}

/** Delete: { id } */
export async function DELETE(request: Request) {
  const { user, response } = await guardMutation(request, "editor");
  if (response) return response;
  const body = (await readJson(request)) as { id?: unknown } | null;
  const id = typeof body?.id === "string" ? body.id : "";
  try {
    await updateStore((store) => {
      const index = (store.enquiries ?? []).findIndex((e) => e.id === id);
      if (index === -1) throw Object.assign(new Error("not-found"), { notFound: true });
      const [removed] = store.enquiries!.splice(index, 1);
      audit(store, user.username, "enquiry.delete", removed.email);
    });
    return json({ ok: true });
  } catch (error) {
    if ((error as { notFound?: boolean }).notFound)
      return json({ error: "Enquiry not found." }, 404);
    throw error;
  }
}
