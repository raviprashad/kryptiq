import type { CourseModule } from "@/data/modules";

/**
 * Shared content model for the admin panel and the public site.
 * Courses, certifications, admin users, settings and the audit log live in
 * one store document (Postgres JSONB, or a local JSON file without a DB).
 * See src/lib/store.server.ts.
 */

export type Role = "superadmin" | "editor" | "viewer";
export type PublishStatus = "draft" | "published";

export type ExamQuestionContent = {
  id: string;
  module?: number;
  question: string;
  options: string[];
  correctOption: string;
};

export type Course = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  audience: string;
  outcomes: string[];
  level: string;
  duration: string;
  mode: string;
  status: PublishStatus;
  passMarkPercent: number;
  certificateTitle: string;
  modules: CourseModule[];
  examQuestions: ExamQuestionContent[];
  createdAt: string;
  updatedAt: string;
};

export type Certification = {
  id: string;
  slug: string;
  title: string;
  description: string;
  validity: string;
  /** Certificate validity in months from issue. 0 = no expiry. */
  validityMonths: number;
  status: PublishStatus;
  courseSlug: string;
  createdAt: string;
  updatedAt: string;
};

export type AdminUser = {
  username: string;
  role: Role;
  /** scrypt hash, format "scrypt:<saltHex>:<hashHex>". Never sent to clients. */
  passwordHash: string;
  /** Encrypted TOTP secret (AES-256-GCM), set when 2-step verification is on. */
  totpSecretEnc?: string;
  /** Encrypted pending TOTP secret during enrolment (not yet confirmed). */
  totpPendingEnc?: string;
  totpEnabledAt?: string;
  disabled: boolean;
  createdAt: string;
};

export type SectionSetting = {
  status: "coming-soon" | "live";
  text: string;
};

export type SiteSettings = {
  sections: Record<"products" | "services" | "careers" | "contact", SectionSetting>;
};

export type AuditEntry = {
  id: string;
  at: string;
  username: string;
  action: string;
  detail: string;
};

export type Enquiry = {
  id: string;
  at: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  read: boolean;
};

export type TotpState = {
  secretEnc?: string;
  pendingEnc?: string;
  enabledAt?: string;
};

export type Store = {
  version: 1;
  seededAt: string;
  courses: Course[];
  certifications: Certification[];
  users: AdminUser[];
  revokedCertificates: string[];
  settings: SiteSettings;
  audit: AuditEntry[];
  /** Contact-form enquiries (newest last). Optional for older stores. */
  enquiries?: Enquiry[];
  /** 2-step verification state for the bootstrap "admin" account. */
  bootstrapTotp?: TotpState;
};

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const USERNAME_RE = /^[a-zA-Z0-9_.-]{3,40}$/;

const str = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";
const strList = (v: unknown, maxItems: number, maxLen: number) =>
  Array.isArray(v)
    ? v
        .filter((x): x is string => typeof x === "string")
        .map((x) => x.trim().slice(0, maxLen))
        .filter(Boolean)
        .slice(0, maxItems)
    : [];

export function validateModules(input: unknown): { modules: CourseModule[]; errors: string[] } {
  const errors: string[] = [];
  if (!Array.isArray(input)) return { modules: [], errors: ["Modules must be a JSON array."] };
  if (input.length > 60) errors.push("A course can have at most 60 modules.");
  const seen = new Set<string>();
  const modules: CourseModule[] = [];
  input.forEach((raw, i) => {
    const m = (raw ?? {}) as Record<string, unknown>;
    const at = `Module ${i + 1}`;
    const slug = str(m.slug, 80);
    const title = str(m.title, 160);
    if (!SLUG_RE.test(slug)) errors.push(`${at}: slug must be lowercase letters, numbers and hyphens.`);
    if (seen.has(slug)) errors.push(`${at}: duplicate module slug "${slug}".`);
    seen.add(slug);
    if (!title) errors.push(`${at}: title is required.`);
    const sectionsRaw = Array.isArray(m.sections) ? m.sections : [];
    if (!Array.isArray(m.sections)) errors.push(`${at}: sections must be an array.`);
    const sections = sectionsRaw.slice(0, 30).map((sRaw, si) => {
      const s = (sRaw ?? {}) as Record<string, unknown>;
      const heading = str(s.heading, 200);
      const paragraphs = strList(s.paragraphs, 20, 6000);
      if (!heading) errors.push(`${at} section ${si + 1}: heading is required.`);
      if (!paragraphs.length) errors.push(`${at} section ${si + 1}: at least one paragraph is required.`);
      const bullets = strList(s.bullets, 20, 500);
      return { heading, paragraphs, ...(bullets.length ? { bullets } : {}) };
    });
    const quizRaw = Array.isArray(m.quiz) ? m.quiz : [];
    if (!Array.isArray(m.quiz)) errors.push(`${at}: quiz must be an array.`);
    const quiz = quizRaw.slice(0, 30).map((qRaw, qi) => {
      const q = (qRaw ?? {}) as Record<string, unknown>;
      const question = str(q.question, 1000);
      const options = strList(q.options, 8, 500);
      const answerIndex = typeof q.answerIndex === "number" ? q.answerIndex : -1;
      if (!question) errors.push(`${at} quiz ${qi + 1}: question is required.`);
      if (options.length < 2) errors.push(`${at} quiz ${qi + 1}: at least 2 options are required.`);
      if (new Set(options).size !== options.length) errors.push(`${at} quiz ${qi + 1}: options must be unique.`);
      if (answerIndex < 0 || answerIndex >= options.length)
        errors.push(`${at} quiz ${qi + 1}: answerIndex must point to one of the options.`);
      return { question, options, answerIndex, explanation: str(q.explanation, 2000) };
    });
    const scenarioRaw = (m.scenario ?? {}) as Record<string, unknown>;
    modules.push({
      slug,
      number: i + 1,
      title,
      summary: str(m.summary, 600),
      objectives: strList(m.objectives, 12, 400),
      sections,
      scenario: {
        title: str(scenarioRaw.title, 200) || "Scenario",
        body: str(scenarioRaw.body, 6000),
      },
      takeaways: strList(m.takeaways, 12, 600),
      quiz,
    });
  });
  return { modules, errors };
}

export function validateExamQuestions(input: unknown): {
  questions: ExamQuestionContent[];
  errors: string[];
} {
  const errors: string[] = [];
  if (!Array.isArray(input)) return { questions: [], errors: ["Exam questions must be a JSON array."] };
  if (input.length > 200) errors.push("An exam can have at most 200 questions.");
  const seen = new Set<string>();
  const questions: ExamQuestionContent[] = [];
  input.forEach((raw, i) => {
    const q = (raw ?? {}) as Record<string, unknown>;
    const at = `Exam question ${i + 1}`;
    const id = str(q.id, 40) || `q${String(i + 1).padStart(2, "0")}`;
    if (seen.has(id)) errors.push(`${at}: duplicate id "${id}".`);
    seen.add(id);
    const question = str(q.question, 1200);
    const options = strList(q.options, 8, 600);
    const correctOption = str(q.correctOption, 600);
    if (!question) errors.push(`${at}: question is required.`);
    if (options.length < 2) errors.push(`${at}: at least 2 options are required.`);
    if (new Set(options).size !== options.length) errors.push(`${at}: options must be unique.`);
    if (!options.includes(correctOption))
      errors.push(`${at}: correctOption must exactly match one of the options.`);
    questions.push({
      id,
      ...(typeof q.module === "number" ? { module: q.module } : {}),
      question,
      options,
      correctOption,
    });
  });
  return { questions, errors };
}

export function validateCourseInput(
  input: unknown,
  existingSlugs: string[],
  selfSlug?: string,
): { course: Omit<Course, "id" | "createdAt" | "updatedAt"> | null; errors: string[] } {
  const raw = (input ?? {}) as Record<string, unknown>;
  const errors: string[] = [];
  const slug = str(raw.slug, 80).toLowerCase();
  const title = str(raw.title, 160);
  if (!SLUG_RE.test(slug)) errors.push("Slug must be lowercase letters, numbers and hyphens.");
  if (slug !== selfSlug && existingSlugs.includes(slug))
    errors.push(`A course with slug "${slug}" already exists.`);
  if (!title) errors.push("Title is required.");
  const status = raw.status === "published" ? "published" : "draft";
  const passMarkPercent =
    typeof raw.passMarkPercent === "number" ? Math.round(raw.passMarkPercent) : NaN;
  if (!Number.isFinite(passMarkPercent) || passMarkPercent < 1 || passMarkPercent > 100)
    errors.push("Pass mark must be a percentage between 1 and 100.");
  const { modules, errors: moduleErrors } = validateModules(raw.modules ?? []);
  const { questions, errors: examErrors } = validateExamQuestions(raw.examQuestions ?? []);
  errors.push(...moduleErrors, ...examErrors);
  if (status === "published") {
    if (!modules.length) errors.push("A published course needs at least one module.");
    if (!questions.length) errors.push("A published course needs at least one exam question.");
  }
  if (errors.length) return { course: null, errors };
  return {
    errors,
    course: {
      slug,
      title,
      summary: str(raw.summary, 600),
      description: str(raw.description, 6000),
      audience: str(raw.audience, 1000),
      outcomes: strList(raw.outcomes, 12, 400),
      level: str(raw.level, 60) || "Foundation",
      duration: str(raw.duration, 60) || "Self-paced",
      mode: str(raw.mode, 60) || "Online",
      status,
      passMarkPercent,
      certificateTitle: str(raw.certificateTitle, 160) || title,
      modules,
      examQuestions: questions,
    },
  };
}

export function validateCertificationInput(
  input: unknown,
  courseSlugs: string[],
  existingSlugs: string[],
  selfSlug?: string,
): { certification: Omit<Certification, "id" | "createdAt" | "updatedAt"> | null; errors: string[] } {
  const raw = (input ?? {}) as Record<string, unknown>;
  const errors: string[] = [];
  const slug = str(raw.slug, 80).toLowerCase();
  const title = str(raw.title, 160);
  const courseSlug = str(raw.courseSlug, 80);
  if (!SLUG_RE.test(slug)) errors.push("Slug must be lowercase letters, numbers and hyphens.");
  if (slug !== selfSlug && existingSlugs.includes(slug))
    errors.push(`A certification with slug "${slug}" already exists.`);
  if (!title) errors.push("Title is required.");
  if (!courseSlugs.includes(courseSlug)) errors.push("Linked course does not exist.");
  const validityMonths =
    typeof raw.validityMonths === "number" ? Math.round(raw.validityMonths) : 12;
  if (!Number.isFinite(validityMonths) || validityMonths < 0 || validityMonths > 120)
    errors.push("Validity must be between 0 (no expiry) and 120 months.");
  if (errors.length) return { certification: null, errors };
  return {
    errors,
    certification: {
      slug,
      title,
      description: str(raw.description, 3000),
      validityMonths,
      validity:
        validityMonths === 0
          ? "No expiry"
          : validityMonths === 12
            ? "12 months (1 year)"
            : `${validityMonths} months`,
      status: raw.status === "published" ? "published" : "draft",
      courseSlug,
    },
  };
}
