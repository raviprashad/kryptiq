import type { Metadata } from "next";
import PageShell, { ProseSection } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Security",
  description:
    "Report a vulnerability to kryptiq — responsible disclosure policy, scope and safe harbour.",
};

export default function SecurityPage() {
  return (
    <PageShell
      eyebrow="Security"
      title="Responsible disclosure."
      intro="Found a security problem in kryptiq systems? Tell us, and we will work with you to fix it."
    >
      <ProseSection heading="How to report">
        <p>
          Email{" "}
          <a
            href="mailto:security@kryptiq.in?subject=Security%20report"
            className="font-medium text-brand-blue underline-offset-4 hover:underline"
          >
            security@kryptiq.in
          </a>{" "}
          with a clear description of the issue, where you found it, and steps
          to reproduce it. Screenshots or a short proof of concept help. If
          the issue involves personal data, please do not download or share
          more of it than needed to show the problem.
        </p>
        <p>
          A machine-readable version of this policy is at{" "}
          <a href="/.well-known/security.txt" className="text-brand-blue underline-offset-4 hover:underline">
            /.well-known/security.txt
          </a>
          .
        </p>
      </ProseSection>

      <ProseSection heading="Scope">
        <p>
          In scope: kryptiq.in and its subdomains, including the course,
          examination, certificate verification and contact systems.
        </p>
        <p>
          Out of scope: denial-of-service attacks, spam or social engineering
          of our people, physical attacks, and vulnerabilities in third-party
          services we merely use (report those to the provider; you may copy
          us in).
        </p>
      </ProseSection>

      <ProseSection heading="Safe harbour">
        <p>
          If you research in good faith, follow this policy, avoid privacy
          violations and service disruption, and give us reasonable time to
          fix the issue before disclosing it publicly, we will not pursue
          legal action against you for that research and we will treat your
          report as authorised testing.
        </p>
        <p>
          Please do not access, modify or delete other people&rsquo;s data,
          and stop and report immediately if you encounter personal data.
        </p>
      </ProseSection>

      <ProseSection heading="What to expect">
        <p>
          We will acknowledge your report, investigate, and keep you updated
          on the fix. We are an early-stage company and do not currently run
          a paid bug bounty, so we cannot promise a reward — but we are
          genuinely grateful, and with your permission we are happy to credit
          you for a valid report.
        </p>
      </ProseSection>
    </PageShell>
  );
}
