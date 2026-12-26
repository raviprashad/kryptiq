import Link from "next/link";
import CertificatePreview from "@/components/CertificatePreview";
import SpotTheAttack from "@/components/SpotTheAttack";
import { course } from "@/data/site";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <section className="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr]">
        <div>
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Security and law for the age of AI.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
          kryptiq works where artificial intelligence, cyber law and security
          meet. Our first course is open to everyone.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link
            href={course.href}
            className="rounded-md bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Start {course.title}
          </Link>
          <Link href="/certifications" className="text-sm font-medium underline underline-offset-4">
            About the certificate
          </Link>
        </div>
        </div>
        <SpotTheAttack />
      </section>

      <section className="grid items-center gap-10 border-t border-slate-200 py-16 md:grid-cols-2 md:py-24">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{course.title}</h2>
          <p className="mt-4 max-w-md leading-relaxed text-slate-600">
            {course.moduleCount} modules and a {course.examQuestionCount}-question
            exam. Free, with no login. Score {course.passMarkPercent}% or more to
            receive your certificate.
          </p>
          <a
            href="/api/certificate/sample"
            className="mt-6 inline-block text-sm font-medium text-brand-blue underline underline-offset-4"
          >
            View sample certificate (PDF)
          </a>
        </div>
        <CertificatePreview />
      </section>

      <p className="border-t border-slate-200 py-10 text-sm text-slate-600">
        Products, services and careers are coming soon.
      </p>
    </div>
  );
}
