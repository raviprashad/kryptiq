"use client";

import { usePathname, useRouter } from "next/navigation";
import { adminBaseFromPathname } from "@/lib/admin-path";
import { useState } from "react";
import type { Course } from "@/lib/content-types";
import { DeleteButton, ErrorList, adminFetch, btnGhost, btnPrimary, inputClass, labelClass } from "./ui";

const MODULE_TEMPLATE = [
  {
    slug: "getting-started",
    number: 1,
    title: "Getting Started",
    summary: "One-line module summary.",
    objectives: ["First learning objective"],
    sections: [
      {
        heading: "Introduction",
        paragraphs: ["Theory paragraph one.", "Theory paragraph two."],
        bullets: ["Key point"],
      },
    ],
    scenario: { title: "Scenario: example", body: "A short real-world scenario." },
    takeaways: ["Main takeaway"],
    quiz: [
      {
        question: "Sample quiz question?",
        options: ["Correct option", "Wrong option", "Another wrong option"],
        answerIndex: 0,
        explanation: "Why the correct option is correct.",
      },
    ],
  },
];

const EXAM_TEMPLATE = [
  {
    id: "q01",
    module: 1,
    question: "Sample exam question?",
    options: ["Correct option", "Wrong option", "Another wrong option", "Fourth option"],
    correctOption: "Correct option",
  },
];

export default function CourseForm({
  initial,
  readOnly,
}: {
  initial?: Course;
  readOnly: boolean;
}) {
  const router = useRouter();
  const base = adminBaseFromPathname(usePathname());
  const isNew = !initial;
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    summary: initial?.summary ?? "",
    description: initial?.description ?? "",
    audience: initial?.audience ?? "",
    outcomes: (initial?.outcomes ?? []).join("\n"),
    level: initial?.level ?? "Foundation",
    duration: initial?.duration ?? "Self-paced",
    mode: initial?.mode ?? "Online",
    status: initial?.status ?? "draft",
    passMarkPercent: initial?.passMarkPercent ?? 80,
    certificateTitle: initial?.certificateTitle ?? "",
  });
  const [modulesJson, setModulesJson] = useState(
    JSON.stringify(initial?.modules ?? MODULE_TEMPLATE, null, 2),
  );
  const [examJson, setExamJson] = useState(
    JSON.stringify(initial?.examQuestions ?? EXAM_TEMPLATE, null, 2),
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form, value: string | number) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrors([]);
    setSaved("");
    let modules: unknown;
    let examQuestions: unknown;
    try {
      modules = JSON.parse(modulesJson);
    } catch {
      setErrors(["Modules JSON is not valid JSON. Check commas and quotes."]);
      return;
    }
    try {
      examQuestions = JSON.parse(examJson);
    } catch {
      setErrors(["Exam questions JSON is not valid JSON. Check commas and quotes."]);
      return;
    }
    setBusy(true);
    try {
      const payload = {
        ...form,
        outcomes: form.outcomes.split("\n").map((s) => s.trim()).filter(Boolean),
        modules,
        examQuestions,
      };
      const data = await adminFetch(
        isNew ? "/api/admin/courses" : `/api/admin/courses/${initial.slug}`,
        { method: isNew ? "POST" : "PUT", body: JSON.stringify(payload) },
      );
      const course = data.course as Course;
      setSaved(`Saved “${course.title}” (${course.status}).`);
      if (isNew || course.slug !== initial?.slug) router.push(`${base}/courses/${course.slug}`);
      router.refresh();
    } catch (err) {
      setErrors((err as { errors?: string[] }).errors ?? ["Save failed."]);
    } finally {
      setBusy(false);
    }
  }

  const field = (
    key: keyof typeof form,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <div>
      <label htmlFor={`course-${key}`} className={labelClass}>{label}</label>
      <input
        id={`course-${key}`}
        value={form[key]}
        disabled={readOnly}
        onChange={(e) =>
          set(key, props.type === "number" ? Number(e.target.value) : e.target.value)
        }
        className={inputClass}
        {...props}
      />
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-6">
      <ErrorList errors={errors} />
      {saved && (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {saved}
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        {field("title", "Course title", { required: true, placeholder: "e.g. Cyber Law Essentials" })}
        {field("slug", "Slug (URL)", { required: true, placeholder: "cyber-law-essentials", pattern: "[a-z0-9]+(-[a-z0-9]+)*" })}
        {field("level", "Level")}
        {field("duration", "Duration")}
        {field("mode", "Mode")}
        {field("passMarkPercent", "Pass mark %", { type: "number", min: 1, max: 100, required: true })}
        {field("certificateTitle", "Certificate title (printed on PDF)")}
        <div>
          <label htmlFor="course-status" className={labelClass}>Status</label>
          <select
            id="course-status"
            value={form.status}
            disabled={readOnly}
            onChange={(e) => set("status", e.target.value)}
            className={inputClass}
          >
            <option value="draft">Draft (hidden from public site)</option>
            <option value="published">Published (live)</option>
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="course-summary" className={labelClass}>Summary (course list)</label>
        <textarea id="course-summary" rows={2} value={form.summary} disabled={readOnly}
          onChange={(e) => set("summary", e.target.value)} className={inputClass} />
      </div>
      <div>
        <label htmlFor="course-description" className={labelClass}>Description (course page)</label>
        <textarea id="course-description" rows={4} value={form.description} disabled={readOnly}
          onChange={(e) => set("description", e.target.value)} className={inputClass} />
      </div>
      <div>
        <label htmlFor="course-audience" className={labelClass}>Who it is for</label>
        <textarea id="course-audience" rows={2} value={form.audience} disabled={readOnly}
          onChange={(e) => set("audience", e.target.value)} className={inputClass} />
      </div>
      <div>
        <label htmlFor="course-outcomes" className={labelClass}>Learning outcomes (one per line)</label>
        <textarea id="course-outcomes" rows={4} value={form.outcomes} disabled={readOnly}
          onChange={(e) => set("outcomes", e.target.value)} className={inputClass} />
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="course-modules" className={labelClass}>
            Modules — theory + quiz (JSON)
          </label>
          {!readOnly && (
            <button type="button" className={btnGhost}
              onClick={() => {
                try {
                  const current = JSON.parse(modulesJson) as unknown[];
                  const next = structuredClone(MODULE_TEMPLATE[0]);
                  next.slug = `module-${current.length + 1}`;
                  next.number = current.length + 1;
                  next.title = `Module ${current.length + 1}`;
                  setModulesJson(JSON.stringify([...current, next], null, 2));
                } catch {
                  setErrors(["Fix the modules JSON before adding another module."]);
                }
              }}>
              + Add module template
            </button>
          )}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Array of modules in order (reorder by moving blocks; numbering is automatic).
          Each module: slug, title, summary, objectives, sections (heading, paragraphs,
          bullets), scenario, takeaways, quiz (question, options, answerIndex, explanation).
        </p>
        <textarea id="course-modules" rows={18} spellCheck={false} value={modulesJson}
          disabled={readOnly} onChange={(e) => setModulesJson(e.target.value)}
          className={`${inputClass} font-mono text-xs leading-relaxed`} />
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="course-exam" className={labelClass}>
            Exam questions (JSON, answers stay server-side)
          </label>
          {!readOnly && (
            <button type="button" className={btnGhost}
              onClick={() => {
                try {
                  const current = JSON.parse(examJson) as unknown[];
                  const next = structuredClone(EXAM_TEMPLATE[0]);
                  next.id = `q${String(current.length + 1).padStart(2, "0")}`;
                  setExamJson(JSON.stringify([...current, next], null, 2));
                } catch {
                  setErrors(["Fix the exam JSON before adding another question."]);
                }
              }}>
              + Add question template
            </button>
          )}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Each question: id, question, options, correctOption (must exactly match one
          option). Candidates never receive the answers; scoring is server-side.
        </p>
        <textarea id="course-exam" rows={14} spellCheck={false} value={examJson}
          disabled={readOnly} onChange={(e) => setExamJson(e.target.value)}
          className={`${inputClass} font-mono text-xs leading-relaxed`} />
      </div>

      {!readOnly && (
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={busy} className={btnPrimary}>
            {busy ? "Saving…" : isNew ? "Create course" : "Save changes"}
          </button>
          {!isNew && (
            <DeleteButton
              url={`/api/admin/courses/${initial.slug}`}
              label="Delete course"
              confirmText={`Delete “${initial.title}” permanently? Participant records are kept.`}
              redirectTo="/admin/courses"
            />
          )}
        </div>
      )}
      {readOnly && <p className="text-sm text-slate-500">Your role is read-only.</p>}
    </form>
  );
}
