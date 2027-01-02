import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { modules } from "@/data/modules";
import { course as seedCourseMeta } from "@/data/site";
import { examQuestions, PASS_MARK_PERCENT } from "@/lib/exam-questions.server";
import type { Store } from "@/lib/content-types";

/**
 * Content store. SERVER ONLY.
 *
 * One JSON document holding courses, certifications, admin users, settings,
 * revoked certificate IDs and the audit log.
 * - With DATABASE_URL: Postgres table `kryptiq_store` (row id "main"),
 *   created automatically. Updates run in a transaction with the row locked.
 * - Without it: data/store.json on local disk (atomic replace). Needs a
 *   persistent disk — use Postgres on Vercel/serverless.
 *
 * Seeding: on first use the store is created from the AI Security 101
 * content in src/data/modules.ts + src/lib/exam-questions.server.ts.
 * Once the store exists it is NEVER overwritten by seeding, so admin edits
 * survive redeploys. Exam records (exam_records) are untouched.
 */

export function dataDir(): string {
  return process.env.KRYPTIQ_DATA_DIR ?? path.join(process.cwd(), "data");
}

const STORE_FILE = () => path.join(dataDir(), "store.json");

export function seedStore(): Store {
  const now = new Date().toISOString();
  return {
    version: 1,
    seededAt: now,
    courses: [
      {
        id: randomUUID(),
        slug: seedCourseMeta.slug,
        title: seedCourseMeta.title,
        summary: seedCourseMeta.summary,
        description:
          "Artificial intelligence is now inside products, workplaces and public services — and it fails in ways ordinary software does not. This foundation course teaches how AI systems are attacked and how to secure them: prompt injection, data poisoning, model theft, adversarial examples, LLM application security, governance and cyber law, red teaming and incident response.",
        audience:
          "Students, developers, security professionals, founders, and anyone who uses or builds AI systems. No prior AI specialisation is assumed; basic familiarity with software and security ideas helps.",
        outcomes: [
          "Explain how AI systems are attacked — injection, poisoning, extraction, evasion — and how to defend them",
          "Design LLM applications with trust boundaries, least-privilege tools and safe RAG",
          "Recognise privacy, governance and cyber-law duties that apply to AI deployment",
          "Run adversarial evaluation and red teaming, and respond to AI incidents",
        ],
        level: "Foundation",
        duration: "Self-paced",
        mode: "Online",
        status: "published",
        passMarkPercent: PASS_MARK_PERCENT,
        certificateTitle: seedCourseMeta.title,
        modules: structuredClone(modules),
        examQuestions: structuredClone(examQuestions),
        createdAt: now,
        updatedAt: now,
      },
    ],
    certifications: [
      {
        id: randomUUID(),
        slug: "ai-security-101-certificate",
        title: "AI Security 101 Certificate",
        description:
          "Issued only to candidates who pass the AI Security 101 certificate examination. The certificate carries the candidate's name and marks, plus a signed verification code anyone can check.",
        validity: "12 months (1 year)",
        validityMonths: 12,
        status: "published",
        courseSlug: seedCourseMeta.slug,
        createdAt: now,
        updatedAt: now,
      },
    ],
    users: [],
    revokedCertificates: [],
    settings: {
      sections: {
        products: { status: "coming-soon", text: "" },
        services: { status: "coming-soon", text: "" },
        careers: { status: "live", text: "" },
        contact: { status: "live", text: "" },
      },
    },
    audit: [],
    enquiries: [],
  };
}

/**
 * Fill in fields added after a store was first seeded (existing production
 * stores predate enquiries / certificate validity / 2FA). Never overwrites
 * admin choices: a certification that already has validityMonths keeps it.
 */
export function normalizeStore(store: Store): Store {
  store.enquiries ??= [];
  for (const cert of store.certifications) {
    if (typeof cert.validityMonths !== "number") {
      cert.validityMonths = 12;
      cert.validity = "12 months (1 year)";
    }
  }
  return store;
}

let client: ReturnType<typeof postgres> | null = null;
let tableReady = false;

async function database() {
  if (!process.env.DATABASE_URL) return null;
  client ??= postgres(process.env.DATABASE_URL, { max: 1 });
  if (!tableReady) {
    await client`CREATE TABLE IF NOT EXISTS kryptiq_store (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL
    )`;
    tableReady = true;
  }
  return client;
}

function isStore(value: unknown): value is Store {
  const s = value as Store;
  return Boolean(
    s &&
      s.version === 1 &&
      Array.isArray(s.courses) &&
      Array.isArray(s.certifications) &&
      Array.isArray(s.users) &&
      Array.isArray(s.revokedCertificates) &&
      Array.isArray(s.audit) &&
      s.settings?.sections,
  );
}

async function readFileStore(): Promise<Store | null> {
  try {
    const parsed = JSON.parse(await readFile(STORE_FILE(), "utf8")) as unknown;
    return isStore(parsed) ? parsed : null;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

async function writeFileStore(store: Store): Promise<void> {
  await mkdir(dataDir(), { recursive: true });
  const tmp = `${STORE_FILE()}.tmp-${process.pid}`;
  await writeFile(tmp, JSON.stringify(store, null, 2), "utf8");
  await rename(tmp, STORE_FILE());
}

/** Read the store, seeding it on first use. */
export async function getStore(): Promise<Store> {
  const sql = await database();
  if (sql) {
    const rows = await sql`SELECT data FROM kryptiq_store WHERE id = 'main'`;
    if (rows.length && isStore(rows[0].data)) return normalizeStore(rows[0].data as Store);
    const seed = seedStore();
    const inserted = await sql`
      INSERT INTO kryptiq_store (id, data) VALUES ('main', ${sql.json(seed as never)})
      ON CONFLICT (id) DO NOTHING RETURNING data`;
    if (inserted.length) return inserted[0].data as Store;
    const again = await sql`SELECT data FROM kryptiq_store WHERE id = 'main'`;
    return normalizeStore(again[0].data as Store);
  }
  const existing = await readFileStore();
  if (existing) return normalizeStore(existing);
  const seed = seedStore();
  await writeFileStore(seed);
  return seed;
}

let fileQueue: Promise<unknown> = Promise.resolve();

/**
 * Atomically read-modify-write the store. The mutator may throw to abort
 * (nothing is saved). Returns the mutator's result.
 */
export async function updateStore<T>(
  mutator: (store: Store) => T | Promise<T>,
): Promise<T> {
  const sql = await database();
  if (sql) {
    return sql.begin(async (tx) => {
      const rows = await tx`SELECT data FROM kryptiq_store WHERE id = 'main' FOR UPDATE`;
      let store: Store;
      if (rows.length && isStore(rows[0].data)) {
        store = normalizeStore(rows[0].data as Store);
      } else {
        store = seedStore();
        await tx`INSERT INTO kryptiq_store (id, data) VALUES ('main', ${tx.json(store as never)})
                 ON CONFLICT (id) DO NOTHING`;
        const locked = await tx`SELECT data FROM kryptiq_store WHERE id = 'main' FOR UPDATE`;
        store = normalizeStore(locked[0].data as Store);
      }
      const result = await mutator(store);
      store.audit = store.audit.slice(-500);
      await tx`UPDATE kryptiq_store SET data = ${tx.json(store as never)} WHERE id = 'main'`;
      return result;
    }) as Promise<T>;
  }
  const run = async (): Promise<T> => {
    const store = normalizeStore((await readFileStore()) ?? seedStore());
    const result = await mutator(store);
    store.audit = store.audit.slice(-500);
    await writeFileStore(store);
    return result;
  };
  const next = fileQueue.then(run, run);
  fileQueue = next.catch(() => undefined);
  return next;
}

export function audit(store: Store, username: string, action: string, detail: string) {
  store.audit.push({
    id: randomUUID(),
    at: new Date().toISOString(),
    username,
    action,
    detail: detail.slice(0, 300),
  });
}
