import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, ShieldCheck } from "lucide-react";
import { publicStore, publishedCertifications } from "@/lib/public-content.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Certifications",
  description:
    "kryptiq certifications — earned by examination, with an automatic, verifiable PDF certificate on passing.",
};

export default async function CertificationsPage() {
  const store = await publicStore();
  const certifications = publishedCertifications(store);

  return (
    <section className="relative overflow-hidden">
      <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <p className="text-sm font-medium text-brand-blue">Certifications</p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Certifications, earned by examination.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
          kryptiq certificates are issued only to candidates who pass the
          examination — never for attendance alone. Every certificate carries
          the candidate&apos;s name and marks, plus a verification code anyone
          can check.
        </p>

        {certifications.map((cert) => {
          const course = store.courses.find((c) => c.slug === cert.courseSlug);
          const needed = course
            ? Math.ceil((course.passMarkPercent / 100) * course.examQuestions.length)
            : 0;
          return (
            <div key={cert.id} className="mt-14 rounded-xl border border-slate-200 px-7 py-10 sm:px-10">
              <p className="text-sm font-medium text-brand-blue">Live now</p>
              <h2 className="mt-3 flex items-center gap-3 text-3xl font-semibold tracking-tight">
                <Award size={30} className="text-brand-blue" aria-hidden />
                {cert.title}
              </h2>
              {cert.description && (
                <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">{cert.description}</p>
              )}
              {course && (
                <ul className="mt-6 max-w-3xl space-y-3 leading-relaxed text-slate-600">
                  <li>
                    <strong className="text-ink">Preparation:</strong> the free{" "}
                    <Link href={`/courses/${course.slug}`} className="text-brand-blue">
                      {course.title}
                    </Link>{" "}
                    course — {course.modules.length} modules, each with theory and a quiz, open to anyone.
                  </li>
                  <li>
                    <strong className="text-ink">Exam:</strong> {course.examQuestions.length}{" "}
                    multiple-choice questions across all modules, shuffled per attempt, no timer.
                  </li>
                  <li>
                    <strong className="text-ink">Pass mark:</strong> {course.passMarkPercent}% ({needed} of{" "}
                    {course.examQuestions.length}), with no negative marking.
                  </li>
                  <li>
                    <strong className="text-ink">Certificate:</strong> generated automatically on
                    passing as a PDF with your name, organisation/college, marks, date and a unique
                    certificate ID.
                  </li>
                  <li>
                    <strong className="text-ink">Validity:</strong> {cert.validity}
                  </li>
                  <li>
                    <strong className="text-ink">Verification:</strong> a signed verification code and
                    QR link let anyone confirm the certificate is genuine.
                  </li>
                </ul>
              )}
              {cert.courseSlug === "ai-security-101" && (
                <figure className="mt-10 max-w-2xl">
                  <Image
                    src="/sample-certificate.png"
                    alt="Sample AI Security 101 certificate"
                    width={1684}
                    height={1190}
                    className="h-auto w-full border border-slate-200"
                  />
                  <figcaption className="mt-3 text-sm text-slate-600">
                    Sample only.{" "}
                    <a href="/api/certificate/sample" className="text-brand-blue underline">
                      Download the sample PDF
                    </a>
                  </figcaption>
                </figure>
              )}
              <div className="mt-8 flex flex-wrap gap-3">
                {course && (
                  <Link
                    href={`/courses/${course.slug}/exam`}
                    className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    Take the exam <ArrowRight size={16} aria-hidden />
                  </Link>
                )}
                <Link
                  href="/verify"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-sm font-medium transition hover:border-brand-blue/50"
                >
                  <ShieldCheck size={16} aria-hidden /> Verify a certificate
                </Link>
              </div>
            </div>
          );
        })}

        <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-7 py-10 text-center sm:px-10">
          <p className="font-medium text-slate-800">More certifications coming soon</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Further kryptiq certifications are in preparation and will be announced here.
          </p>
        </div>
      </div>
    </section>
  );
}
