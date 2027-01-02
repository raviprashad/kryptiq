"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import type { CourseModule } from "@/data/modules";
import {
  loadProgress,
  serverProgressSnapshot,
  subscribeProgress,
} from "@/lib/progress";

export default function CourseModuleList({
  courseSlug,
  modules,
}: {
  courseSlug: string;
  modules: CourseModule[];
}) {
  const progress = useSyncExternalStore(
    subscribeProgress,
    () => loadProgress(courseSlug),
    serverProgressSnapshot,
  );

  const completed = modules.filter((m) => progress[m.slug]?.completed).length;
  const percent = modules.length ? Math.round((completed / modules.length) * 100) : 0;

  return (
    <div>
      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          {completed} of {modules.length} modules completed
        </span>
        <span>{percent}%</span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Course progress"
      >
        <div
          className="h-full rounded-full bg-brand-blue transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-slate-500">
        Progress is saved only in this browser (localStorage). No account needed.
      </p>

      <ol className="mt-8 space-y-3">
        {modules.map((m) => {
          const p = progress[m.slug];
          return (
            <li key={m.slug}>
              <Link
                href={`/courses/${courseSlug}/modules/${m.slug}`}
                className="group flex items-start gap-4 rounded-xl border border-slate-200 bg-slate-50 p-6 transition hover:border-brand-blue/40 hover:bg-slate-50"
              >
                {p?.completed ? (
                  <CheckCircle2 size={24} className="mt-0.5 shrink-0 text-emerald-700" aria-label="Completed" />
                ) : (
                  <Circle size={24} className="mt-0.5 shrink-0 text-slate-600" aria-label="Not completed" />
                )}
                <span className="flex-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Module {m.number}
                    {p?.completed && (
                      <span className="ml-2 normal-case tracking-normal text-emerald-700">
                        Quiz best: {p.score}/{p.total}
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-lg font-semibold leading-snug">
                    {m.title}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-slate-600">
                    {m.summary}
                  </span>
                </span>
                <ArrowRight
                  size={18}
                  aria-hidden
                  className="mt-1 shrink-0 text-slate-500 transition group-hover:translate-x-1 group-hover:text-brand-blue"
                />
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
