import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Award, BookOpen, ClipboardList, Users } from "lucide-react";
import CourseModuleList from "@/components/CourseModuleList";
import { publicStore } from "@/lib/public-content.server";

export const dynamic = "force-dynamic";

async function findCourse(slug: string) {
  const store = await publicStore();
  return store.courses.find((c) => c.slug === slug && c.status === "published");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await findCourse(slug);
  if (!course) return { title: "Course not found" };
  return { title: course.title, description: course.summary };
}

export default async function CoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await findCourse(slug);
  if (!course) notFound();
  const href = `/courses/${course.slug}`;
  const examHref = `${href}/exam`;
  const firstModule = course.modules[0];

  const steps = [
    {
      icon: BookOpen,
      title: `Study ${course.modules.length} modules`,
      body: "Each module has theory, a real-world scenario and key takeaways. All modules are open — study in any order, at your pace.",
    },
    {
      icon: ClipboardList,
      title: "Take the module quizzes",
      body: "Questions per module with instant feedback and explanations. Retry freely; your best score is saved on this device.",
    },
    {
      icon: Award,
      title: "Sit the certificate exam",
      body: `Enter your details, then answer ${course.examQuestions.length} questions. Pass mark is ${course.passMarkPercent}% with no negative marking and no timer.`,
    },
    {
      icon: Users,
      title: "Get your certificate",
      body: "Pass and your PDF certificate — with your name, organisation and marks — is generated automatically, with a verification code anyone can check.",
    },
  ];

  return (
    <section className="relative overflow-hidden">
      <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <p className="text-sm font-medium text-brand-blue">
          Course · Free · Open to everyone · {course.level} · {course.duration} · {course.mode}
        </p>
        <h1 className="mt-4 text-5xl font-semibold tracking-tight">{course.title}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-slate-600">
          {course.description || course.summary}
        </p>
        {course.audience && (
          <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
            <strong className="text-slate-800">Who it is for:</strong> {course.audience}
          </p>
        )}

        <div className="mt-10 flex flex-wrap gap-3">
          {firstModule && (
            <Link
              href={`${href}/modules/${firstModule.slug}`}
              className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Start Module 1 <ArrowRight size={16} aria-hidden />
            </Link>
          )}
          <Link
            href={examHref}
            className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-sm font-medium transition hover:border-brand-blue/50"
          >
            Go to the certificate exam
          </Link>
        </div>

        <div className="mt-20 grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            {course.outcomes.length > 0 && (
              <>
                <h2 className="text-2xl font-semibold tracking-tight">What you will learn</h2>
                <ul className="mt-5 space-y-3">
                  {course.outcomes.map((outcome) => (
                    <li key={outcome} className="flex gap-3 leading-relaxed text-slate-600">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-blue" aria-hidden />
                      {outcome}
                    </li>
                  ))}
                </ul>
              </>
            )}

            <h2 className="mt-14 text-2xl font-semibold tracking-tight">How it works</h2>
            <ol className="mt-6 space-y-6">
              {steps.map((step, i) => (
                <li key={step.title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
                    <step.icon size={20} className="text-brand-blue" aria-hidden />
                  </span>
                  <span>
                    <span className="font-semibold">
                      {i + 1}. {step.title}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-slate-600">{step.body}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-8 rounded-lg bg-slate-50 px-5 py-4 text-sm leading-relaxed text-slate-600">
              We recommend completing all modules and their quizzes before the
              exam, but the exam is not locked — anyone may attempt it.
              Certificates are issued only on passing ({course.passMarkPercent}% or more).
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Modules</h2>
            <div className="mt-6">
              <CourseModuleList courseSlug={course.slug} modules={course.modules} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
