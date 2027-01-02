import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";

/**
 * Exam records. SERVER ONLY: contains email and contact numbers.
 * Uses Postgres when DATABASE_URL is set, otherwise a local file
 * (data/exam-records.jsonl), which needs a server with a persistent disk.
 */
export type ExamRecord = {
  takenAt: string;
  name: string;
  email: string;
  contact: string;
  organisation: string;
  course: string;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  certificateId: string;
};

const FILE = path.join(
  process.env.KRYPTIQ_DATA_DIR ?? path.join(process.cwd(), "data"),
  "exam-records.jsonl",
);

let client: ReturnType<typeof postgres> | null = null;
let ready = false;

async function database() {
  if (!process.env.DATABASE_URL) return null;
  client ??= postgres(process.env.DATABASE_URL, { max: 1, prepare: false });
  if (!ready) {
    await client`CREATE TABLE IF NOT EXISTS exam_records (
      id BIGSERIAL PRIMARY KEY,
      data JSONB NOT NULL
    )`;
    ready = true;
  }
  return client;
}

export async function saveRecord(record: ExamRecord): Promise<void> {
  const sql = await database();
  if (sql) {
    await sql`INSERT INTO exam_records (data) VALUES (${sql.json(record)})`;
    return;
  }
  await mkdir(path.dirname(FILE), { recursive: true });
  await appendFile(FILE, JSON.stringify(record) + "\n", "utf8");
}

export async function listRecords(): Promise<ExamRecord[]> {
  const sql = await database();
  if (sql) {
    const rows = await sql`SELECT data FROM exam_records ORDER BY id`;
    return rows.map((r) => r.data as ExamRecord);
  }
  try {
    const text = await readFile(FILE, "utf8");
    return text.split("\n").filter(Boolean).map((line) => JSON.parse(line) as ExamRecord);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}
