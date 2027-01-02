import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Props = {
  eyebrow: string;
  title: string;
  intro: string;
  areas?: string[];
  /** Admin-controlled section status; defaults to coming soon. */
  status?: "coming-soon" | "live";
  liveText?: string;
};

export default function ComingSoon({ eyebrow, title, intro, areas, status = "coming-soon", liveText }: Props) {
  const live = status === "live";
  return (
    <section className="relative overflow-hidden">
      <div className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
        <p className="text-sm font-medium text-brand-blue">
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
          {live && liveText ? liveText : intro}
        </p>

        {!live && (
          <p className="mt-10 inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-1.5 text-sm text-slate-800">
            <span className="h-2 w-2 rounded-full bg-brand-blue" aria-hidden />
            Coming soon
          </p>
        )}

        {areas && areas.length > 0 && (
          <ul className="mt-12 grid max-w-3xl gap-3 sm:grid-cols-3">
            {areas.map((area) => (
              <li
                key={area}
                className="rounded-lg border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-800"
              >
                {area}
                <span className="mt-1 block text-xs text-slate-500">Coming soon</span>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-16 text-sm text-slate-600">
          Meanwhile, our courses are live and open to everyone.{" "}
          <Link
            href="/courses"
            className="inline-flex items-center gap-1 font-medium text-brand-blue hover:text-brand-blue"
          >
            Browse courses <ArrowRight size={15} aria-hidden />
          </Link>
        </p>
      </div>
    </section>
  );
}
