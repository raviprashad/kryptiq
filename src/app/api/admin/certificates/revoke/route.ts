import { guardMutation, json, readJson } from "@/lib/admin-api.server";
import { audit, updateStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Revoke or un-revoke a certificate ID. Superadmin only. */
export async function POST(request: Request) {
  const { user, response } = await guardMutation(request, "superadmin");
  if (response) return response;
  const body = (await readJson(request)) as {
    certificateId?: unknown;
    revoked?: unknown;
  } | null;
  const certificateId =
    typeof body?.certificateId === "string" ? body.certificateId.trim() : "";
  if (!certificateId) return json({ error: "certificateId is required." }, 422);
  const revoked = body?.revoked !== false;
  const list = await updateStore((store) => {
    const has = store.revokedCertificates.includes(certificateId);
    if (revoked && !has) store.revokedCertificates.push(certificateId);
    if (!revoked && has)
      store.revokedCertificates = store.revokedCertificates.filter((id) => id !== certificateId);
    audit(
      store,
      user.username,
      revoked ? "certificate.revoke" : "certificate.unrevoke",
      certificateId,
    );
    return store.revokedCertificates;
  });
  return json({ revokedCertificates: list });
}
