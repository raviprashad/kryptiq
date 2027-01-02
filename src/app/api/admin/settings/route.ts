import { guard, guardMutation, json, readJson } from "@/lib/admin-api.server";
import { audit, getStore, updateStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SECTIONS = ["products", "services", "careers", "contact"] as const;

export async function GET() {
  const { response } = await guard("viewer");
  if (response) return response;
  const store = await getStore();
  return json({ settings: store.settings });
}

export async function PUT(request: Request) {
  const { user, response } = await guardMutation(request, "editor");
  if (response) return response;
  const body = (await readJson(request)) as {
    sections?: Record<string, { status?: unknown; text?: unknown }>;
  } | null;
  const settings = await updateStore((store) => {
    for (const key of SECTIONS) {
      const incoming = body?.sections?.[key];
      if (!incoming) continue;
      store.settings.sections[key] = {
        status: incoming.status === "live" ? "live" : "coming-soon",
        text: typeof incoming.text === "string" ? incoming.text.trim().slice(0, 2000) : "",
      };
    }
    audit(store, user.username, "settings.update", "Site section settings updated");
    return store.settings;
  });
  return json({ settings });
}
