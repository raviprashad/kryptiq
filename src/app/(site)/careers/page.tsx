import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Briefcase, Globe, HeartHandshake } from "lucide-react";
import PageShell, { ProseSection } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "kryptiq careers — one open unpaid remote internship across cyber security, AI, development and deployment.",
};

const tracks = [
  {
    title: "Cyber Security",
    body: "Security research, hands-on labs, and helping test and harden what we build.",
  },
  {
    title: "AI",
    body: "AI security experiments, evaluations, and content for our courses and tools.",
  },
  {
    title: "Development",
    body: "Building and improving the kryptiq website and internal tools (TypeScript / Next.js).",
  },
  {
    title: "Deployment",
    body: "Shipping, hosting, domains, email and the operational side of running our stack.",
  },
];

export default function CareersPage() {
  return (
    <PageShell
      eyebrow="Careers"
      title="Build with kryptiq."
      intro="We are a small, early team working across AI, cyber law and security. One internship position is open right now."
    >
      <article className="rounded-xl border border-slate-200 p-7 sm:p-10">
        <p className="text-sm font-medium text-brand-blue">Open position</p>
        <h2 className="mt-3 flex items-center gap-3 text-3xl font-semibold tracking-tight">
          <Briefcase size={28} className="text-brand-blue" aria-hidden />
          Intern
        </h2>
        <ul className="mt-5 flex flex-wrap gap-2 text-sm">
          <li className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-3.5 py-1.5">
            <Globe size={14} aria-hidden /> Remote / online
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-3.5 py-1.5">
            <HeartHandshake size={14} aria-hidden /> Unpaid internship
          </li>
        </ul>
        <p className="mt-6 max-w-3xl leading-relaxed text-slate-600">
          This is a learning-first internship. You will work on real kryptiq
          tasks with guidance, in one (or a mix) of the tracks below. Please
          read this plainly before applying: the internship is{" "}
          <strong className="text-ink">unpaid</strong> and fully{" "}
          <strong className="text-ink">remote</strong>. We do not promise a
          stipend, a job, or a pre-placement offer at the end. What we do
          offer is real work, honest feedback, and a certificate of
          completion for interns who finish their agreed work.
        </p>

        <h3 className="mt-10 text-lg font-semibold">Tracks</h3>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {tracks.map((track) => (
            <li key={track.title} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
              <p className="font-semibold">{track.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{track.body}</p>
            </li>
          ))}
        </ul>

        <ProseSection heading="Who should apply">
          <p>
            Students and early-career learners who are genuinely interested in
            cyber security, AI, development or deployment, can give regular
            time each week, and are comfortable working online and asking
            questions. Prior experience helps but curiosity and consistency
            matter more.
          </p>
        </ProseSection>

        <ProseSection heading="How to apply">
          <p>
            Email{" "}
            <a
              href="mailto:careers@kryptiq.in?subject=Internship%20application"
              className="font-medium text-brand-blue underline-offset-4 hover:underline"
            >
              careers@kryptiq.in
            </a>{" "}
            with your name, college/organisation, the track you are interested
            in, what you have built or studied so far, and how many hours a
            week you can give. Links to your work (GitHub, write-ups, projects)
            are welcome.
          </p>
        </ProseSection>

        <a
          href="mailto:careers@kryptiq.in?subject=Internship%20application"
          className="mt-10 inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Apply by email <ArrowRight size={16} aria-hidden />
        </a>
      </article>

      <p className="mt-10 text-sm leading-relaxed text-slate-600">
        No other roles are open right now. If you are interested in kryptiq in
        another way, write to{" "}
        <Link href="/contact" className="font-medium text-brand-blue underline-offset-4 hover:underline">
          contact@kryptiq.in via the Contact page
        </Link>
        .
      </p>
    </PageShell>
  );
}
