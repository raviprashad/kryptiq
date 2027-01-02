import { verifyCertificateToken } from "@/lib/certificate.server";
import { buildCertificatePdf } from "@/lib/certificate-pdf.server";
import { getStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";
  const payload = verifyCertificateToken(token);
  if (!payload) {
    return Response.json(
      { error: "Invalid or tampered certificate token." },
      { status: 422, headers: { "Cache-Control": "no-store" } },
    );
  }
  try {
    const store = await getStore();
    if (store.revokedCertificates.includes(payload.id)) {
      return Response.json(
        { error: "This certificate has been revoked by kryptiq." },
        { status: 410, headers: { "Cache-Control": "no-store" } },
      );
    }
  } catch (error) {
    console.error("[kryptiq] Revocation check failed", (error as Error).message);
  }
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.NODE_ENV === "production" ? "https://kryptiq.in" : url.origin);
  const pdfBytes = await buildCertificatePdf(payload, token, origin);
  return new Response(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="kryptiq-${payload.course.replace(/\s+/g, "-")}-Certificate-${payload.id}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
