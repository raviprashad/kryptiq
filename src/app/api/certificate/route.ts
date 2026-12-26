import { verifyCertificateToken } from "@/lib/certificate.server";
import { buildCertificatePdf } from "@/lib/certificate-pdf.server";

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
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? url.origin;
  const pdfBytes = await buildCertificatePdf(payload, token, origin);
  return new Response(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="kryptiq-${payload.course.replace(/\s+/g, "-")}-Certificate-${payload.id}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
