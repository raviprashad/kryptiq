import type { Metadata } from "next";
import Link from "next/link";
import PageShell, { ProseSection } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms for using the kryptiq website, courses, certificate examinations and certificates.",
};

export default function TermsPage() {
  return (
    <PageShell
      eyebrow="Terms"
      title="Terms of Use"
      intro="The rules for using this website and kryptiq courses and certificates. Last updated 2 January 2027."
    >
      <ProseSection heading="Using this website">
        <p>
          By using kryptiq.in you agree to these terms. Content on this site
          is for general information and learning. Course material on cyber
          law and governance is educational information, not legal advice for
          your specific situation.
        </p>
      </ProseSection>

      <ProseSection heading="Courses and examinations">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Courses are free and open unless stated otherwise. No account is
            required; your progress is stored in your browser.
          </li>
          <li>
            Enter your own correct details for the certificate exam — the name
            you enter is the name printed on the certificate.
          </li>
          <li>
            Take the exam yourself. Having someone else take it for you, or
            submitting details that are not yours, may lead us to revoke the
            certificate.
          </li>
          <li>
            The pass mark and validity period for each certification are shown
            on the{" "}
            <Link href="/certifications" className="text-brand-blue underline-offset-4 hover:underline">
              Certifications page
            </Link>
            . Certificates show an expiry date where one applies; an expired
            certificate remains a true record of a past result but no longer
            shows current validity.
          </li>
        </ul>
      </ProseSection>

      <ProseSection heading="Certificates">
        <p>
          A kryptiq certificate records that the named person passed the
          stated examination on the stated date with the stated marks. It is
          not a degree, a licence, or a government-recognised qualification,
          and we do not claim otherwise. Anyone may check a certificate on
          our{" "}
          <Link href="/verify" className="text-brand-blue underline-offset-4 hover:underline">
            verification page
          </Link>
          . We may revoke a certificate obtained dishonestly or issued in
          error; revoked certificates fail verification.
        </p>
      </ProseSection>

      <ProseSection heading="Acceptable use">
        <p>
          Do not misuse this website: no attempts to break its security
          outside our{" "}
          <Link href="/security" className="text-brand-blue underline-offset-4 hover:underline">
            responsible disclosure policy
          </Link>
          , no scraping that burdens the service, no impersonation, and no
          unlawful content in enquiries or applications.
        </p>
      </ProseSection>

      <ProseSection heading="Internships and careers">
        <p>
          Roles listed on the{" "}
          <Link href="/careers" className="text-brand-blue underline-offset-4 hover:underline">
            Careers page
          </Link>{" "}
          state plainly whether they are paid or unpaid and remote or
          on-site. Applying does not guarantee selection, and an internship
          does not guarantee employment afterwards.
        </p>
      </ProseSection>

      <ProseSection heading="Liability">
        <p>
          The website and free courses are provided &ldquo;as is&rdquo;.
          To the extent permitted by law, kryptiq is not liable for losses
          arising from reliance on general educational content, or from
          temporary unavailability of the website.
        </p>
      </ProseSection>

      <ProseSection heading="Changes and contact">
        <p>
          We may update these terms; the current version will always be on
          this page. Questions:{" "}
          <a href="mailto:contact@kryptiq.in" className="text-brand-blue underline-offset-4 hover:underline">
            contact@kryptiq.in
          </a>
          . See also our{" "}
          <Link href="/privacy" className="text-brand-blue underline-offset-4 hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </ProseSection>
    </PageShell>
  );
}
