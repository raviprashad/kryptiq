import { buildCertificatePdf } from "@/lib/certificate-pdf.server";
import { course, site } from "@/data/site";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const pdf = await buildCertificatePdf(
    {
      v: 1,
      id: "KRY-SAMPLE",
      name: "Your Name",
      organisation: "Your Organisation",
      course: course.title,
      score: 23,
      total: 25,
      percent: 92,
      date: new Date().toISOString().slice(0, 10),
      expires: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10),
    },
    null,
    site.url,
  );
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="kryptiq-sample-certificate.pdf"',
    },
  });
}
