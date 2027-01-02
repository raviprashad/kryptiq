import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, BookOpen, ClipboardList } from "lucide-react";
import { publicStore, publishedCourses } from "@/lib/public-content.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "kryptiq courses — AI Security 101 is live and open to everyone, with more courses coming soon.",
};

export default async function CoursesPage() {
  const store = await publicStore();
  const courses = publishedCourses(store);
  return (
    <section className="relative overflow-hidden">
      <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <p className="text-sm font-medium text-brand-blue">Courses</p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Learn with kryptiq.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
          Courses are one part of kryptiq, alongside our products and services.
          Our live courses are below — free, open to anyone, no account needed.
        </p>

        {courses.map((course) => (
          <div key={course.slug} className="mt-14 rounded-xl border border-slate-200 px-7 py-10 sm:px-10">
            <p className="text-sm font-medium text-brand-blue">
              Live now · Free · {course.level} · {course.mode}
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">{course.title}</h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">{course.summary}</p>
            <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm text-slate-600">
              <li className="inline-flex items-center gap-2">
                <BookOpen size={16} className="text-brand-blue" aria-hidden />
                {course.modules.length} modules with theory and quizzes
              </li>
              <li className="inline-flex items-center gap-2">
                <ClipboardList size={16} className="text-brand-blue" aria-hidden />
                {course.examQuestions.length}-question certificate exam · {course.passMarkPercent}% to pass · no negative marking
              </li>
              <li className="inline-flex items-center gap-2">
                <Award size={16} className="text-brand-blue" aria-hidden />
                Automatic PDF certificate with your name and marks
              </li>
            </ul>
            <Link
              href={`/courses/${course.slug}`}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Open the course <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        ))}

        <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-7 py-10 text-center sm:px-10">
          <p className="font-medium text-slate-800">More courses coming soon</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Additional kryptiq courses are in preparation and will be announced here.
          </p>
        </div>
      </div>
    </section>
  );
}
