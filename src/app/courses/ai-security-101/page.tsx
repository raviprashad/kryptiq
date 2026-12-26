import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, BookOpen, ClipboardList, Users } from "lucide-react";
import CourseModuleList from "@/components/CourseModuleList";
import { course } from "@/data/site";

export const metadata: Metadata = {
  title: "AI Security 101",
  description:
    "Free open course: 10 modules on securing AI systems with theory and quizzes, then a 25-question certificate exam (80% to pass, no negative marking) and an automatic PDF certificate.",
};

const outcomes = [
  "Explain how AI systems are attacked — injection, poisoning, extraction, evasion — and how to defend them",
  "Design LLM applications with trust boundaries, least-privilege tools and safe RAG",
  "Recognise privacy, governance and cyber-law duties that apply to AI deployment",
  "Run adversarial evaluation and red teaming, and respond to AI incidents",
];

const steps = [
  {
    icon: BookOpen,
    title: "Study 10 modules",
    body: "Each module has theory, a real-world scenario and key takeaways. All modules are open — study in any order, at your pace.",
  },
  {
    icon: ClipboardList,
    title: "Take the module quizzes",
    body: "Five questions per module with instant feedback and explanations. Retry freely; your best score is saved on this device.",
  },
  {
    icon: Award,
    title: "Sit the certificate exam",
    body: "Enter your details, then answer 25 questions. Pass mark is 80% with no negative marking and no timer.",
  },
  {
    icon: Users,
    title: "Get your certificate",
    body: "Pass and your PDF certificate — with your name, organisation and marks — is generated automatically, with a verification code anyone can check.",
  },
];

export default function CoursePage() {
  return (
    <section className="relative overflow-hidden">
      <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <p className="text-sm font-medium text-brand-blue">
          Course · Free · Open to everyone
        </p>
        <h1 className="mt-4 text-5xl font-semibold tracking-tight">{course.title}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-slate-600">
          Artificial intelligence is now inside products, workplaces and public
          services — and it fails in ways ordinary software does not. This
          foundation course teaches how AI systems are attacked and how to
          secure them: prompt injection, data poisoning, model theft,
          adversarial examples, LLM application security, governance and cyber
          law, red teaming and incident response.
        </p>
        <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
          <strong className="text-slate-800">Who it is for:</strong> students,
          developers, security professionals, founders, and anyone who uses or
          builds AI systems. No prior AI specialisation is assumed; basic
          familiarity with software and security ideas helps.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href={`${course.href}/modules/introduction-to-ai-security`}
            className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Start Module 1 <ArrowRight size={16} aria-hidden />
          </Link>
          <Link
            href={course.examHref}
            className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-sm font-medium transition hover:border-brand-blue/50"
          >
            Go to the certificate exam
          </Link>
        </div>

        <div className="mt-20 grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">What you will learn</h2>
            <ul className="mt-5 space-y-3">
              {outcomes.map((outcome) => (
                <li key={outcome} className="flex gap-3 leading-relaxed text-slate-600">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-blue" aria-hidden />
                  {outcome}
                </li>
              ))}
            </ul>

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
                    <span className="mt-1 block text-sm leading-relaxed text-slate-600">
                      {step.body}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-8 rounded-lg bg-slate-50 px-5 py-4 text-sm leading-relaxed text-slate-600">
              We recommend completing all 10 modules and their quizzes before
              the exam, but the exam is not locked — anyone may attempt it.
              Certificates are issued only on passing (80% or more).
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Modules</h2>
            <div className="mt-6">
              <CourseModuleList />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
