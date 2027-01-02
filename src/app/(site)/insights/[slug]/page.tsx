import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import PageShell, { ProseSection } from "@/components/PageShell";
import { insights } from "@/data/insights";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return insights.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const article = insights.find((a) => a.slug === slug);
  if (!article) return { title: "Insights" };
  return { title: article.title, description: article.summary };
}

export default async function InsightPage({ params }: Params) {
  const { slug } = await params;
  const article = insights.find((a) => a.slug === slug);
  if (!article) notFound();
  return (
    <PageShell
      eyebrow="Insights"
      title={article.title}
      intro={article.summary}
    >
      <p className="-mt-4 text-sm text-slate-500">
        {new Date(`${article.date}T00:00:00Z`).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        })}{" "}
        · {article.readingMinutes} min read · kryptiq
      </p>
      <div className="mt-8">
        {article.sections.map((section) => (
          <ProseSection key={section.heading} heading={section.heading}>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </ProseSection>
        ))}
      </div>
      <p className="mt-14 border-t border-slate-200 pt-8">
        <Link
          href="/insights"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-blue underline-offset-4 hover:underline"
        >
          <ArrowLeft size={15} aria-hidden /> All insights
        </Link>
      </p>
    </PageShell>
  );
}
