"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import type { QuizQuestion } from "@/data/modules";
import { saveModuleProgress } from "@/lib/progress";

type Props = {
  courseSlug: string;
  moduleSlug: string;
  quiz: QuizQuestion[];
};

export default function ModuleQuiz({ courseSlug, moduleSlug, quiz }: Props) {
  const [selected, setSelected] = useState<(number | null)[]>(
    () => quiz.map(() => null),
  );
  const [checked, setChecked] = useState(false);

  const answered = selected.filter((s) => s !== null).length;
  const score = quiz.reduce(
    (sum, q, i) => sum + (selected[i] === q.answerIndex ? 1 : 0),
    0,
  );

  function choose(qIndex: number, optionIndex: number) {
    if (checked) return;
    setSelected((prev) => {
      const next = [...prev];
      next[qIndex] = optionIndex;
      return next;
    });
  }

  function check() {
    setChecked(true);
    saveModuleProgress(
      moduleSlug,
      { completed: true, score, total: quiz.length },
      courseSlug,
    );
  }

  function retry() {
    setSelected(quiz.map(() => null));
    setChecked(false);
  }

  return (
    <section aria-label="Module quiz" className="mt-16">
      <h2 className="text-2xl font-semibold tracking-tight">Check your understanding</h2>
      <p className="mt-2 text-sm text-slate-600">
        {quiz.length} questions · instant feedback · retry as often as you like.
        Your best score is saved on this device.
      </p>

      <ol className="mt-8 space-y-8">
        {quiz.map((q, qIndex) => (
          <li key={qIndex} className="rounded-xl border border-slate-200 bg-slate-50 p-6">
            <p className="font-medium leading-relaxed">
              <span className="text-slate-500">{qIndex + 1}. </span>
              {q.question}
            </p>
            <div className="mt-4 space-y-2" role="radiogroup" aria-label={`Question ${qIndex + 1}`}>
              {q.options.map((option, oIndex) => {
                const isSelected = selected[qIndex] === oIndex;
                const isCorrect = q.answerIndex === oIndex;
                let classes =
                  "border-slate-200 bg-slate-50 hover:border-brand-blue/40";
                if (checked && isCorrect)
                  classes = "border-emerald-400/60 bg-emerald-400/10";
                else if (checked && isSelected && !isCorrect)
                  classes = "border-rose-400/60 bg-rose-400/10";
                else if (isSelected)
                  classes = "border-brand-blue/60 bg-brand-blue/10";
                return (
                  <button
                    key={oIndex}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={checked}
                    onClick={() => choose(qIndex, oIndex)}
                    className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm leading-relaxed transition ${classes}`}
                  >
                    <span className="mt-0.5 shrink-0 text-slate-600">
                      {String.fromCharCode(65 + oIndex)}.
                    </span>
                    <span className="flex-1">{option}</span>
                    {checked && isCorrect && (
                      <CheckCircle2 size={18} className="shrink-0 text-emerald-700" aria-hidden />
                    )}
                    {checked && isSelected && !isCorrect && (
                      <XCircle size={18} className="shrink-0 text-rose-700" aria-hidden />
                    )}
                  </button>
                );
              })}
            </div>
            {checked && (
              <p className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-600">
                {selected[qIndex] === q.answerIndex ? "Correct. " : "Not quite. "}
                {q.explanation}
              </p>
            )}
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        {!checked ? (
          <button
            type="button"
            onClick={check}
            disabled={answered < quiz.length}
            className="rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Check answers ({answered}/{quiz.length} answered)
          </button>
        ) : (
          <>
            <p className="text-base font-medium" role="status">
              You scored {score} of {quiz.length}.
              {score === quiz.length
                ? " Perfect — module complete."
                : " Module marked complete; retry any time to improve."}
            </p>
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-medium transition hover:border-brand-blue/50"
            >
              <RotateCcw size={15} aria-hidden /> Retry quiz
            </button>
          </>
        )}
      </div>
    </section>
  );
}
