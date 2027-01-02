import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions about kryptiq courses, the certificate exam, certificate expiry and verification, internships and contact.",
};

const faqs: { q: string; a: React.ReactNode }[] = [
  {
    q: "What is kryptiq?",
    a: (
      <>
        A company working in AI, cyber law and security — products and
        services, of which courses and certifications are one part. We are not
        an edutech platform. See the{" "}
        <Link href="/about" className="text-brand-blue underline-offset-4 hover:underline">About page</Link>.
      </>
    ),
  },
  {
    q: "Are the courses free? Do I need an account?",
    a: "AI Security 101 is free and open to anyone. No login and no payment: your progress is saved in your own browser.",
  },
  {
    q: "How does the certificate exam work?",
    a: "You enter your name, email, contact number and organisation/college, then answer 25 multiple-choice questions across all modules. There is no timer and no negative marking. The pass mark is 80% (20 of 25). You may retake the exam; questions and options are reshuffled each attempt.",
  },
  {
    q: "When do I get my certificate?",
    a: "Immediately on passing. The PDF certificate is generated automatically with your name, organisation/college, marks, date, certificate ID, expiry date and a QR verification link.",
  },
  {
    q: "Do certificates expire?",
    a: "Yes — each certification has a validity period set by kryptiq (currently 12 months for AI Security 101 unless changed). The expiry date is printed on the certificate. After it passes, verification still shows the certificate is genuine but marks it EXPIRED. Certificates issued before expiry existed verify as having no expiry.",
  },
  {
    q: "How can someone verify my certificate?",
    a: (
      <>
        They scan the QR code on the certificate, or paste the verification
        code on our{" "}
        <Link href="/verify" className="text-brand-blue underline-offset-4 hover:underline">
          verification page
        </Link>
        . It shows the name, organisation, course, marks, issue date and
        expiry. A tampered code will not validate, and a revoked certificate
        fails verification.
      </>
    ),
  },
  {
    q: "Is the certificate a recognised qualification?",
    a: "It records that you passed our examination. It is not a degree, licence or government-recognised qualification, and we do not claim otherwise.",
  },
  {
    q: "I made a mistake in my name on the certificate. What now?",
    a: (
      <>
        Email{" "}
        <a href="mailto:support@kryptiq.in" className="text-brand-blue underline-offset-4 hover:underline">
          support@kryptiq.in
        </a>{" "}
        with your certificate ID and the correct spelling. The name printed is
        exactly what was entered before the exam, so check it carefully
        before submitting.
      </>
    ),
  },
  {
    q: "Is the internship paid? Is it remote?",
    a: (
      <>
        The current intern position is unpaid and fully remote/online, across
        cyber security, AI, development and deployment tracks. Details and how
        to apply are on the{" "}
        <Link href="/careers" className="text-brand-blue underline-offset-4 hover:underline">
          Careers page
        </Link>
        .
      </>
    ),
  },
  {
    q: "I found a security vulnerability. Where do I report it?",
    a: (
      <>
        Email{" "}
        <a href="mailto:security@kryptiq.in" className="text-brand-blue underline-offset-4 hover:underline">
          security@kryptiq.in
        </a>{" "}
        — our{" "}
        <Link href="/security" className="text-brand-blue underline-offset-4 hover:underline">
          responsible disclosure policy
        </Link>{" "}
        explains scope and safe harbour.
      </>
    ),
  },
  {
    q: "How do I contact kryptiq about something else?",
    a: (
      <>
        The{" "}
        <Link href="/contact" className="text-brand-blue underline-offset-4 hover:underline">
          Contact page
        </Link>{" "}
        lists our general, support, sales, careers and security addresses,
        plus an enquiry form.
      </>
    ),
  },
];

export default function FaqPage() {
  return (
    <PageShell
      eyebrow="FAQ"
      title="Frequently asked questions."
      intro="Courses, the exam, certificates, internships and contacting us."
    >
      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
        {faqs.map((item) => (
          <details key={item.q} className="group px-6 py-5">
            <summary className="cursor-pointer list-none font-semibold marker:hidden">
              {item.q}
            </summary>
            <div className="mt-3 leading-relaxed text-slate-600">{item.a}</div>
          </details>
        ))}
      </div>
    </PageShell>
  );
}
