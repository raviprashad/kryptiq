import { guard, json } from "@/lib/admin-api.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const { user, response } = await guard("viewer");
  if (response) return response;
  return json({ user });
}
