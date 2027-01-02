import { listRecords, type ExamRecord } from "@/lib/records.server";

export type ParticipantFilter = {
  search?: string;
  result?: string; // passed | failed
  course?: string;
};

export function filterRecords(records: ExamRecord[], filter: ParticipantFilter): ExamRecord[] {
  const search = (filter.search ?? "").trim().toLowerCase();
  return records
    .filter((r) => {
      if (filter.result === "passed" && !r.passed) return false;
      if (filter.result === "failed" && r.passed) return false;
      if (filter.course && r.course !== filter.course) return false;
      if (search) {
        const haystack = `${r.name} ${r.email} ${r.organisation} ${r.contact}`.toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    })
    .sort((a, b) => b.takenAt.localeCompare(a.takenAt));
}

export async function participantStats() {
  const records = await listRecords();
  const unique = new Set(records.map((r) => r.email.toLowerCase())).size;
  const passed = records.filter((r) => r.passed).length;
  return {
    records,
    totalAttempts: records.length,
    uniqueParticipants: unique,
    passed,
    failed: records.length - passed,
    passPercent: records.length ? Math.round((passed / records.length) * 100) : 0,
    certificatesIssued: records.filter((r) => r.certificateId).length,
    recent: [...records].sort((a, b) => b.takenAt.localeCompare(a.takenAt)).slice(0, 8),
  };
}

const COLUMNS: (keyof ExamRecord)[] = [
  "takenAt", "name", "email", "contact", "organisation", "course",
  "score", "total", "percent", "passed", "certificateId",
];

function cell(value: unknown) {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function recordsCsv(records: ExamRecord[]): string {
  return (
    "\uFEFF" +
    [COLUMNS.join(","), ...records.map((r) => COLUMNS.map((c) => cell(r[c])).join(","))].join("\r\n")
  );
}
