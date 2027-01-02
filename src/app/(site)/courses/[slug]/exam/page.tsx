import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import ExamClient from "@/components/ExamClient";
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
  if (!course) return { title: "Exam not found" };
  return {
    title: `${course.title} — Certificate Exam`,
    description: `${course.examQuestions.length}-question certificate exam for ${course.title}. Pass mark ${course.passMarkPercent}%, no negative marking.`,
  };
}

export default async function ExamPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await findCourse(slug);
  if (!course) notFound();
  const total = course.examQuestions.length;
  const needed = Math.ceil((course.passMarkPercent / 100) * total);

  return (
    <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-20">
      <Link href={`/courses/${course.slug}`} className="inline-flex items-center gap-2 text-sm text-slate-600 transition hover:text-brand-blue">
        <ArrowLeft size={15} aria-hidden /> Back to {course.title}
      </Link>
      <p className="mt-10 text-sm font-medium text-brand-blue">Certificate exam</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">{course.title} exam</h1>
      <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-600">
        {total} multiple-choice questions covering all {course.modules.length} modules,
        shuffled for every attempt. The pass mark is{" "}
        <strong className="text-ink">{course.passMarkPercent}%</strong> ({needed} of {total}),
        there is <strong className="text-ink">no negative marking</strong>, and no timer.
        Score {course.passMarkPercent}% or more and your certificate — with your name
        and marks — is generated automatically. Certificates are issued only on passing.
      </p>
      <p className="mt-3 max-w-3xl leading-relaxed text-slate-600">
        We recommend completing the modules and quizzes first, but anyone may
        attempt the exam. First, enter your details below.
      </p>
      <div className="mt-10">
        <ExamClient
          course={{
            slug: course.slug,
            title: course.title,
            passMarkPercent: course.passMarkPercent,
          }}
        />
      </div>
    </section>
  );
}
