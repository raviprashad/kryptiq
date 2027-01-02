import { NextResponse } from "next/server";
import { isExpired, verifyCertificateToken } from "@/lib/certificate.server";
import { getStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ valid: false, error: "Invalid request." }, { status: 400 });
  }
  const token = (body as { token?: unknown })?.token;
  const payload = typeof token === "string" ? verifyCertificateToken(token) : null;
  if (!payload) {
    return NextResponse.json(
      { valid: false, error: "This verification code is not valid." },
      { status: 422, headers: { "Cache-Control": "no-store" } },
    );
  }
  // Revocation list: an admin can revoke a certificate ID; the signed token
  // itself cannot be un-issued, so verification checks the list every time.
  try {
    const store = await getStore();
    if (store.revokedCertificates.includes(payload.id)) {
      return NextResponse.json(
        {
          valid: false,
          revoked: true,
          error: "This certificate has been revoked by kryptiq.",
          certificate: payload,
        },
        { status: 422, headers: { "Cache-Control": "no-store" } },
      );
    }
  } catch (error) {
    console.error("[kryptiq] Revocation check failed", (error as Error).message);
  }
  return NextResponse.json(
    { valid: true, expired: isExpired(payload), certificate: payload },
    { headers: { "Cache-Control": "no-store" } },
  );
}
