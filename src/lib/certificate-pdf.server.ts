import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, degrees, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import QRCode from "qrcode";
import type { CertificatePayload } from "@/lib/certificate.server";

const NAVY = rgb(0.02, 0.05, 0.12);
const CYAN = rgb(0.1, 0.71, 1);
const BLUE = rgb(0.18, 0.42, 1);
const VIOLET = rgb(0.49, 0.23, 0.93);
const GREY = rgb(0.35, 0.4, 0.48);

function centered(
  page: PDFPage,
  text: string,
  y: number,
  font: PDFFont,
  size: number,
  color = NAVY,
) {
  const width = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: (page.getWidth() - width) / 2, y, size, font, color });
}

function fitSize(font: PDFFont, text: string, start: number, maxWidth: number) {
  let size = start;
  while (size > 12 && font.widthOfTextAtSize(text, size) > maxWidth) size -= 2;
  return size;
}

export async function buildCertificatePdf(
  payload: CertificatePayload,
  token: string | null, // null = sample
  origin: string,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${payload.course} Certificate — ${payload.name}`);
  pdf.setAuthor("kryptiq");
  pdf.setSubject(`Certificate ${payload.id}`);
  const page = pdf.addPage([842, 595]); // A4 landscape
  const { width, height } = page.getSize();

  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const serifBold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const sans = await pdf.embedFont(StandardFonts.Helvetica);
  const sansBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  // Frame + brand gradient bar
  page.drawRectangle({ x: 24, y: 24, width: width - 48, height: height - 48, borderColor: NAVY, borderWidth: 2 });
  page.drawRectangle({ x: 34, y: 34, width: width - 68, height: height - 68, borderColor: CYAN, borderWidth: 0.75 });
  const barY = height - 52;
  const barW = (width - 68) / 3;
  page.drawRectangle({ x: 34, y: barY, width: barW, height: 5, color: CYAN });
  page.drawRectangle({ x: 34 + barW, y: barY, width: barW, height: 5, color: BLUE });
  page.drawRectangle({ x: 34 + barW * 2, y: barY, width: barW, height: 5, color: VIOLET });

  // Logo
  try {
    const logoBytes = await readFile(path.join(process.cwd(), "public", "logo-white.png"));
    const logo = await pdf.embedPng(logoBytes);
    const logoSize = 92;
    page.drawImage(logo, {
      x: (width - logoSize) / 2,
      y: height - 168,
      width: logoSize,
      height: logoSize,
    });
  } catch {
    centered(page, "kryptiq", height - 120, sansBold, 26);
  }

  centered(page, "CERTIFICATE OF ACHIEVEMENT", height - 205, sansBold, 13, GREY);
  centered(page, "This is to certify that", height - 240, serif, 16, GREY);

  const nameSize = fitSize(serifBold, payload.name, 40, width - 220);
  centered(page, payload.name, height - 292, serifBold, nameSize);
  const nameWidth = serifBold.widthOfTextAtSize(payload.name, nameSize);
  page.drawLine({
    start: { x: (width - nameWidth) / 2 - 24, y: height - 306 },
    end: { x: (width + nameWidth) / 2 + 24, y: height - 306 },
    thickness: 1,
    color: CYAN,
  });

  centered(
    page,
    `of ${payload.organisation} has successfully completed the course`,
    height - 336,
    serif,
    fitSize(serif, `of ${payload.organisation} has successfully completed the course`, 16, width - 200),
    GREY,
  );
  centered(page, payload.course, height - 374, sansBold, 26, BLUE);
  centered(
    page,
    `and passed the certificate examination with ${payload.score} of ${payload.total} marks (${payload.percent}%).`,
    height - 404,
    serif,
    15,
    GREY,
  );

  const dateText = new Date(`${payload.date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const expiryText = payload.expires
    ? `  ·  Valid until ${new Date(`${payload.expires}T00:00:00Z`).toLocaleDateString("en-GB", {
        day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
      })}`
    : "";
  centered(page, `Issued by kryptiq  ·  ${dateText}${expiryText}`, height - 448, sans, 12, NAVY);
  centered(page, `Certificate ID: ${payload.id}`, height - 470, sans, 11, GREY);

  if (token === null) {
    page.drawText("SAMPLE", {
      x: 205, y: 150, size: 120, font: sansBold, color: GREY,
      opacity: 0.12, rotate: degrees(30),
    });
    centered(page, "Sample for illustration only. Not a valid certificate.", 64, sans, 10, GREY);
    return pdf.save();
  }

  // QR code to the verification page
  const verifyUrl = `${origin}/verify?token=${encodeURIComponent(token)}`;
  try {
    const qrPng = await QRCode.toBuffer(verifyUrl, { width: 220, margin: 1 });
    const qr = await pdf.embedPng(qrPng);
    page.drawImage(qr, { x: width - 150, y: 52, width: 84, height: 84 });
    page.drawText("Scan to verify", {
      x: width - 150,
      y: 42,
      size: 8,
      font: sans,
      color: GREY,
    });
  } catch {
    // QR is an enhancement; the printed code below still verifies.
  }

  // Verification code (the signed token), wrapped in small type
  page.drawText("Verification code:", { x: 56, y: 118, size: 8, font: sansBold, color: GREY });
  const code = token;
  const charsPerLine = 72;
  for (let i = 0; i < code.length; i += charsPerLine) {
    page.drawText(code.slice(i, i + charsPerLine), {
      x: 56,
      y: 106 - (i / charsPerLine) * 11,
      size: 7.5,
      font: sans,
      color: GREY,
    });
  }
  page.drawText(`Verify at ${origin}/verify`, { x: 56, y: 52, size: 8, font: sans, color: GREY });

  return pdf.save();
}

