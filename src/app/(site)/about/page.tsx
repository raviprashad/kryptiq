import type { Metadata } from "next";
import Link from "next/link";
import PageShell, { ProseSection } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "About",
  description:
    "About kryptiq — a company working in AI, cyber law and security, with products, services, courses and certifications.",
};

export default function AboutPage() {
  return (
    <PageShell
      eyebrow="About"
      title="Security and law for the age of AI."
      intro="kryptiq is a company working in artificial intelligence, cyber law and security."
    >
      <ProseSection heading="What we do">
        <p>
          AI is now inside products, workplaces and public services — and it
          fails in ways ordinary software does not. kryptiq works where AI,
          cyber law and security meet: understanding how AI systems are
          attacked, how to defend them, and what the law expects from the
          people who build and deploy them.
        </p>
        <p>
          Our work has several parts. We are building security{" "}
          <Link href="/products" className="text-brand-blue underline-offset-4 hover:underline">products</Link>{" "}
          and preparing{" "}
          <Link href="/services" className="text-brand-blue underline-offset-4 hover:underline">services</Link>{" "}
          in AI security, cyber law and security consulting; details will be
          published when they are ready to announce, and until then those
          pages honestly say &ldquo;coming soon&rdquo;.
        </p>
      </ProseSection>

      <ProseSection heading="Courses and certifications">
        <p>
          Courses and certifications are one part of kryptiq — not the whole
          company, and we are not an edutech platform. Our first course,{" "}
          <Link href="/courses/ai-security-101" className="text-brand-blue underline-offset-4 hover:underline">
            AI Security 101
          </Link>
          , is free and open to anyone, and its certificate is earned only by
          passing the examination. Every certificate carries a signed
          verification code and QR link that anyone can{" "}
          <Link href="/verify" className="text-brand-blue underline-offset-4 hover:underline">
            verify
          </Link>
          .
        </p>
      </ProseSection>

      <ProseSection heading="How we work">
        <p>
          We would rather publish less and have it be true. We do not claim
          clients, partnerships, accreditations or statistics we do not have,
          and where something is still being built, we say so. The same
          honesty applies to security: if you find a problem in our systems,
          our{" "}
          <Link href="/security" className="text-brand-blue underline-offset-4 hover:underline">
            security page
          </Link>{" "}
          explains how to report it.
        </p>
      </ProseSection>

      <ProseSection heading="Get in touch">
        <p>
          Questions, business enquiries, or interest in joining us — the{" "}
          <Link href="/contact" className="text-brand-blue underline-offset-4 hover:underline">
            Contact page
          </Link>{" "}
          lists the right email address for each.
        </p>
      </ProseSection>
    </PageShell>
  );
}
