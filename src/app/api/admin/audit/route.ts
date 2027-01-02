import { guard, json } from "@/lib/admin-api.server";
import { getStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const { response } = await guard("superadmin");
  if (response) return response;
  const store = await getStore();
  return json({ audit: [...store.audit].reverse() });
}
