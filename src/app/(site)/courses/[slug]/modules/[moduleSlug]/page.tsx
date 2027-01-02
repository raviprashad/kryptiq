import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Lightbulb, Target } from "lucide-react";
import ModuleQuiz from "@/components/ModuleQuiz";
import { publicStore } from "@/lib/public-content.server";

export const dynamic = "force-dynamic";

async function find(slug: string, moduleSlug: string) {
  const store = await publicStore();
  const course = store.courses.find((c) => c.slug === slug && c.status === "published");
  const mod = course?.modules.find((m) => m.slug === moduleSlug);
  return { course, mod };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; moduleSlug: string }>;
}): Promise<Metadata> {
  const { slug, moduleSlug } = await params;
  const { course, mod } = await find(slug, moduleSlug);
  if (!course || !mod) return { title: "Module not found" };
  return {
    title: `Module ${mod.number}: ${mod.title} — ${course.title}`,
    description: mod.summary,
  };
}

export default async function ModulePage({
  params,
}: {
  params: Promise<{ slug: string; moduleSlug: string }>;
}) {
  const { slug, moduleSlug } = await params;
  const { course, mod } = await find(slug, moduleSlug);
  if (!course || !mod) notFound();
  const href = `/courses/${course.slug}`;
  const prev = course.modules.find((m) => m.number === mod.number - 1);
  const next = course.modules.find((m) => m.number === mod.number + 1);

  return (
    <article className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-20">
      <Link href={href} className="inline-flex items-center gap-2 text-sm text-slate-600 transition hover:text-brand-blue">
        <ArrowLeft size={15} aria-hidden /> {course.title} — all modules
      </Link>

      <p className="mt-10 text-sm font-medium text-brand-blue">
        Module {mod.number} of {course.modules.length}
      </p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{mod.title}</h1>
      <p className="mt-5 text-lg leading-relaxed text-slate-600">{mod.summary}</p>

      {mod.objectives.length > 0 && (
        <section aria-label="Learning objectives" className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-7">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Target size={18} className="text-brand-blue" aria-hidden />
            By the end of this module you will be able to
          </h2>
          <ul className="mt-4 space-y-2.5">
            {mod.objectives.map((objective) => (
              <li key={objective} className="flex gap-3 leading-relaxed text-slate-600">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-blue" aria-hidden />
                {objective}
              </li>
            ))}
          </ul>
        </section>
      )}

      {mod.sections.map((section) => (
        <section key={section.heading} className="mt-12">
          <h2 className="text-2xl font-semibold tracking-tight">{section.heading}</h2>
          {section.paragraphs.map((paragraph, i) => (
            <p key={i} className="mt-4 leading-[1.85] text-slate-600">{paragraph}</p>
          ))}
          {section.bullets && (
            <ul className="mt-5 space-y-2.5">
              {section.bullets.map((bullet) => (
                <li key={bullet} className="flex gap-3 leading-relaxed text-slate-600">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-violet" aria-hidden />
                  {bullet}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      {mod.scenario.body && (
        <aside className="mt-14 rounded-xl border border-slate-200 px-7 py-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Lightbulb size={19} className="text-brand-blue" aria-hidden />
            {mod.scenario.title}
          </h2>
          <p className="mt-3 leading-[1.85] text-slate-600">{mod.scenario.body}</p>
        </aside>
      )}

      {mod.takeaways.length > 0 && (
        <section aria-label="Key takeaways" className="mt-14">
          <h2 className="text-2xl font-semibold tracking-tight">Key takeaways</h2>
          <ul className="mt-5 space-y-3">
            {mod.takeaways.map((takeaway) => (
              <li key={takeaway} className="flex gap-3 leading-relaxed text-slate-600">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-blue" aria-hidden />
                {takeaway}
              </li>
            ))}
          </ul>
        </section>
      )}

      {mod.quiz.length > 0 && (
        <ModuleQuiz courseSlug={course.slug} moduleSlug={mod.slug} quiz={mod.quiz} />
      )}

      <nav aria-label="Module navigation" className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-8">
        {prev ? (
          <Link href={`${href}/modules/${prev.slug}`} className="inline-flex items-center gap-2 text-sm text-slate-600 transition hover:text-brand-blue">
            <ArrowLeft size={15} aria-hidden /> Module {prev.number}: {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`${href}/modules/${next.slug}`} className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-medium transition hover:border-brand-blue/50">
            Next: Module {next.number} <ArrowRight size={15} aria-hidden />
          </Link>
        ) : (
          <Link href={`${href}/exam`} className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90">
            Take the certificate exam <ArrowRight size={15} aria-hidden />
          </Link>
        )}
      </nav>
    </article>
  );
}
