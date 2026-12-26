import { createHash, timingSafeEqual } from "node:crypto";
import { listRecords, type ExamRecord } from "@/lib/records.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Owner-only CSV download of exam records, protected by ADMIN_PASSWORD. */
const hash = (value: string) => createHash("sha256").update(value).digest();

const COLUMNS: (keyof ExamRecord)[] = [
  "takenAt", "name", "email", "contact", "organisation", "course",
  "score", "total", "percent", "passed", "certificateId",
];

// Quote every cell and neutralise spreadsheet formulas.
function cell(value: unknown) {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return new Response("Not found", { status: 404 });

  const [scheme, encoded] = (request.headers.get("authorization") ?? "").split(" ");
  const given = Buffer.from(encoded ?? "", "base64").toString("utf8");
  if (scheme !== "Basic" || !timingSafeEqual(hash(given), hash(`admin:${password}`))) {
    return new Response("Authentication required", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="kryptiq records"' },
    });
  }

  const records = await listRecords();
  const csv = [
    COLUMNS.join(","),
    ...records.map((r) => COLUMNS.map((c) => cell(r[c])).join(",")),
  ].join("\r\n");
  return new Response("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="kryptiq-exam-records.csv"',
      "Cache-Control": "no-store",
    },
  });
}
