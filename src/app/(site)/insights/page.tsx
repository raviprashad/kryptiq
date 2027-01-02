import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageShell from "@/components/PageShell";
import { insights } from "@/data/insights";

export const metadata: Metadata = {
  title: "Insights",
  description:
    "kryptiq insights — short, practical articles on AI security, certificates and responsible disclosure.",
};

export default function InsightsPage() {
  return (
    <PageShell
      eyebrow="Insights"
      title="Notes on AI, law and security."
      intro="Short, practical articles from kryptiq. No hype — just things worth understanding."
    >
      <ul className="space-y-4">
        {insights.map((article) => (
          <li key={article.slug}>
            <Link
              href={`/insights/${article.slug}`}
              className="block rounded-xl border border-slate-200 p-7 transition hover:border-brand-blue/50"
            >
              <p className="text-sm text-slate-500">
                {new Date(`${article.date}T00:00:00Z`).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  timeZone: "UTC",
                })}{" "}
                · {article.readingMinutes} min read
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">{article.title}</h2>
              <p className="mt-2 max-w-3xl leading-relaxed text-slate-600">{article.summary}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-blue">
                Read article <ArrowRight size={15} aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
