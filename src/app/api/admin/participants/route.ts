import { guard, json } from "@/lib/admin-api.server";
import { filterRecords } from "@/lib/participants.server";
import { listRecords } from "@/lib/records.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const { response } = await guard("viewer");
  if (response) return response;
  const params = new URL(request.url).searchParams;
  const records = filterRecords(await listRecords(), {
    search: params.get("search") ?? undefined,
    result: params.get("result") ?? undefined,
    course: params.get("course") ?? undefined,
  });
  return json({ participants: records, total: records.length });
}
