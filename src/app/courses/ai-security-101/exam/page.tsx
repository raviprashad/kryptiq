import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ExamClient from "@/components/ExamClient";
import { course } from "@/data/site";

export const metadata: Metadata = {
  title: "AI Security 101 — Certificate Exam",
  description:
    "25-question certificate exam for AI Security 101. Pass mark 80%, no negative marking. Certificate with your name and marks is generated automatically on passing.",
};

export default function ExamPage() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-20">
      <Link
        href={course.href}
        className="inline-flex items-center gap-2 text-sm text-slate-600 transition hover:text-brand-blue"
      >
        <ArrowLeft size={15} aria-hidden /> Back to {course.title}
      </Link>
      <p className="mt-10 text-sm font-medium text-brand-blue">
        Certificate exam
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        {course.title} exam
      </h1>
      <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-600">
        25 multiple-choice questions covering all 10 modules, shuffled for
        every attempt. The pass mark is <strong className="text-ink">80%</strong>{" "}
        (20 of 25), there is <strong className="text-ink">no negative marking</strong>,
        and no timer. Score 80% or more and your certificate — with your name
        and marks — is generated automatically. Certificates are issued only on
        passing.
      </p>
      <p className="mt-3 max-w-3xl leading-relaxed text-slate-600">
        We recommend completing the modules and quizzes first, but anyone may
        attempt the exam. First, enter your details below.
      </p>
      <div className="mt-10">
        <ExamClient />
      </div>
    </section>
  );
}
