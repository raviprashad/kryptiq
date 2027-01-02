"use client";

import Link from "next/link";
import { useState } from "react";
import { Award, Download, RotateCcw, ShieldCheck } from "lucide-react";
import { validateCandidate, type CandidateDetails, type CandidateErrors } from "@/lib/candidate";

type ExamQuestion = { id: string; question: string; options: string[] };

type Result = {
  passed: boolean;
  score: number;
  total: number;
  percent: number;
  passMarkPercent: number;
  certificate?: {
    id: string;
    name: string;
    organisation: string;
    course: string;
    score: number;
    total: number;
    percent: number;
    date: string;
    expires?: string;
    token: string;
  };
};

type Stage = "details" | "exam" | "result";

const emptyDetails: CandidateDetails = {
  name: "",
  email: "",
  contact: "",
  organisation: "",
};

export type ExamCourse = {
  slug: string;
  title: string;
  passMarkPercent: number;
};

export default function ExamClient({ course }: { course: ExamCourse }) {
  const [stage, setStage] = useState<Stage>("details");
  const [details, setDetails] = useState<CandidateDetails>(emptyDetails);
  const [errors, setErrors] = useState<CandidateErrors>({});
  const [declaration, setDeclaration] = useState(false);
  const [declarationError, setDeclarationError] = useState("");
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function startExam() {
    const { details: valid, errors: fieldErrors } = validateCandidate(details);
    setErrors(fieldErrors);
    if (!declaration) {
      setDeclarationError("Please confirm the declaration to proceed.");
    } else {
      setDeclarationError("");
    }
    if (!valid || !declaration) return;
    setDetails(valid);
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/exam/questions?course=${encodeURIComponent(course.slug)}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Could not load the exam. Please try again.");
      const data = (await res.json()) as { questions: ExamQuestion[] };
      setQuestions(data.questions);
      setAnswers({});
      setResult(null);
      setStage("exam");
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function submitExam() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/exam/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ details, answers, declaration, courseSlug: course.slug }),
      });
      const data = (await res.json()) as Result & {
        error?: string;
        fieldErrors?: CandidateErrors;
      };
      if (!res.ok) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
          setStage("details");
        }
        throw new Error(data.error ?? "Submission failed. Please try again.");
      }
      setResult(data);
      setStage("result");
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (stage === "details") {
    const fields: {
      key: keyof CandidateDetails;
      label: string;
      type: string;
      autoComplete: string;
      placeholder: string;
    }[] = [
      { key: "name", label: "Full name (as on certificate)", type: "text", autoComplete: "name", placeholder: "e.g. Priya Sharma" },
      { key: "email", label: "Email", type: "email", autoComplete: "email", placeholder: "you@example.com" },
      { key: "contact", label: "Contact number", type: "tel", autoComplete: "tel", placeholder: "+91 98765 43210" },
      { key: "organisation", label: "Organisation / College", type: "text", autoComplete: "organization", placeholder: "e.g. ABC Institute of Technology" },
    ];
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-7 sm:p-10">
        <h2 className="text-2xl font-semibold tracking-tight">Your details</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Enter your details before the exam begins. Your name and
          organisation/college will appear on your certificate if you pass.
        </p>
        <form
          className="mt-8 space-y-5"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void startExam();
          }}
        >
          {fields.map((field) => (
            <div key={field.key}>
              <label htmlFor={`exam-${field.key}`} className="block text-sm font-medium">
                {field.label}
              </label>
              <input
                id={`exam-${field.key}`}
                type={field.type}
                autoComplete={field.autoComplete}
                placeholder={field.placeholder}
                value={details[field.key]}
                aria-invalid={Boolean(errors[field.key])}
                aria-describedby={errors[field.key] ? `exam-${field.key}-error` : undefined}
                onChange={(e) =>
                  setDetails((prev) => ({ ...prev, [field.key]: e.target.value }))
                }
                className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-ink placeholder:text-slate-500"
              />
              {errors[field.key] && (
                <p id={`exam-${field.key}-error`} className="mt-1.5 text-sm text-rose-700">
                  {errors[field.key]}
                </p>
              )}
            </div>
          ))}

          <div>
            <label className="flex items-start gap-3 text-sm leading-relaxed text-slate-600">
              <input
                type="checkbox"
                checked={declaration}
                onChange={(e) => setDeclaration(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-brand-blue"
              />
              <span>
                I confirm these details are correct, and that my name should
                appear on the certificate exactly as entered above.
              </span>
            </label>
            {declarationError && (
              <p className="mt-1.5 text-sm text-rose-700">{declarationError}</p>
            )}
          </div>

          <p className="rounded-lg bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
            Privacy: when you submit the exam, kryptiq keeps a record of your
            name, email, contact number, organisation/college and result. Your
            email and contact number never appear on the certificate.
          </p>

          {error && <p className="text-sm text-rose-700" role="alert">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-brand-blue px-7 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Preparing exam…" : "Start the exam"}
          </button>
        </form>
      </div>
    );
  }

  if (stage === "exam") {
    const answered = Object.keys(answers).length;
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold tracking-tight">Certificate exam</h2>
          <p className="text-sm text-slate-600" role="status">
            {answered} of {questions.length} answered
          </p>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          {questions.length} questions · pass mark {course.passMarkPercent}% · no
          negative marking · no timer. Answer every question, then submit.
        </p>

        <div aria-hidden className="sticky top-16 z-10 mt-6 h-2 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full bg-brand-blue transition-all duration-300"
            style={{ width: `${(answered / Math.max(questions.length, 1)) * 100}%` }}
          />
        </div>

        <ol className="mt-8 space-y-6">
          {questions.map((q, index) => (
            <li key={q.id} className="rounded-xl border border-slate-200 bg-slate-50 p-6">
              <p className="font-medium leading-relaxed">
                <span className="text-slate-500">{index + 1}. </span>
                {q.question}
              </p>
              <div className="mt-4 space-y-2" role="radiogroup" aria-label={`Exam question ${index + 1}`}>
                {q.options.map((option) => {
                  const isSelected = answers[q.id] === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: option }))
                      }
                      className={`w-full rounded-lg border px-4 py-3 text-left text-sm leading-relaxed transition ${
                        isSelected
                          ? "border-brand-blue/60 bg-brand-blue/10"
                          : "border-slate-200 bg-slate-50 hover:border-brand-blue/40"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </li>
          ))}
        </ol>

        {error && <p className="mt-6 text-sm text-rose-700" role="alert">{error}</p>}

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => void submitExam()}
            disabled={busy || answered < questions.length}
            className="rounded-full bg-brand-blue px-7 py-3 text-sm font-semibold text-white transition enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? "Scoring…" : `Submit exam (${answered}/${questions.length})`}
          </button>
          <p className="text-xs text-slate-500">
            Scoring happens on the server. Unanswered questions count as incorrect.
          </p>
        </div>
      </div>
    );
  }

  // Result stage
  if (!result) return null;
  const cert = result.certificate;
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-7 sm:p-10">
      {result.passed && cert ? (
        <>
          <Award size={40} className="text-brand-blue" aria-hidden />
          <h2 className="mt-5 text-3xl font-semibold tracking-tight">
            Congratulations, {cert.name} — you passed.
          </h2>
          <p className="mt-3 text-lg text-slate-600" role="status">
            You scored <strong className="text-ink">{result.score} of {result.total}</strong>{" "}
            ({result.percent}%). The pass mark is {result.passMarkPercent}%.
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Certificate ID: {cert.id}
            {cert.expires ? `, valid until ${cert.expires}` : ""}. Your
            certificate carries a verification code and QR link so anyone can
            confirm it is genuine.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={`/api/certificate?token=${encodeURIComponent(cert.token)}`}
              className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              <Download size={16} aria-hidden /> Download certificate (PDF)
            </a>
            <Link
              href={`/verify?token=${encodeURIComponent(cert.token)}`}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-sm font-medium transition hover:border-brand-blue/50"
            >
              <ShieldCheck size={16} aria-hidden /> Verify this certificate
            </Link>
          </div>
          <p className="mt-8 text-xs leading-relaxed text-slate-500">
            Keep a copy of your PDF. The verification code printed on it remains valid.
          </p>
        </>
      ) : (
        <>
          <h2 className="text-3xl font-semibold tracking-tight">Not this time — keep going.</h2>
          <p className="mt-3 text-lg text-slate-600" role="status">
            You scored <strong className="text-ink">{result.score} of {result.total}</strong>{" "}
            ({result.percent}%). The pass mark is {result.passMarkPercent}%, so no
            certificate is issued for this attempt.
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Revisit the modules, retry the module quizzes, and take the exam
            again when ready — questions and options are reshuffled each
            attempt, and there is no negative marking.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void startExam()}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              <RotateCcw size={16} aria-hidden /> Retake the exam
            </button>
            <Link
              href={`/courses/${course.slug}`}
              className="inline-flex items-center rounded-full border border-slate-300 px-6 py-3 text-sm font-medium transition hover:border-brand-blue/50"
            >
              Back to the modules
            </Link>
          </div>
          {error && <p className="mt-4 text-sm text-rose-700" role="alert">{error}</p>}
        </>
      )}
    </div>
  );
}
