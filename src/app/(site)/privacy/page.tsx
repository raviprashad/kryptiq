import type { Metadata } from "next";
import Link from "next/link";
import PageShell, { ProseSection } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How kryptiq collects, uses and protects personal data on this website, courses, exams and contact form.",
};

export default function PrivacyPage() {
  return (
    <PageShell
      eyebrow="Privacy"
      title="Privacy Policy"
      intro="Plain-language summary of what personal data this website collects, why, and the choices you have. Last updated 2 January 2027."
    >
      <ProseSection heading="Who we are">
        <p>
          kryptiq is a company working in AI, cyber law and security. This
          policy covers the kryptiq website (kryptiq.in), its courses,
          certificate examinations and contact form. For privacy questions or
          requests, email{" "}
          <a href="mailto:contact@kryptiq.in" className="text-brand-blue underline-offset-4 hover:underline">
            contact@kryptiq.in
          </a>
          .
        </p>
      </ProseSection>

      <ProseSection heading="What we collect and why">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Certificate exam:</strong> when you submit an exam attempt
            we record your name, email address, contact number,
            organisation/college, the course, your score and whether you
            passed, plus the certificate ID if one was issued. We use this to
            issue and verify certificates, keep an accurate record of results,
            and contact you about your certificate if needed. Your email and
            contact number never appear on the certificate itself.
          </li>
          <li>
            <strong>Contact form:</strong> your name, email address, topic and
            message, used only to reply to your enquiry.
          </li>
          <li>
            <strong>Course progress:</strong> module progress and quiz scores
            are stored in your own browser (localStorage). They are not sent
            to us.
          </li>
          <li>
            <strong>Technical logs:</strong> our hosting providers keep
            standard server logs (such as IP address and browser type) for
            security and reliability.
          </li>
        </ul>
        <p>
          We do not sell personal data, and we do not use it for advertising.
          We do not knowingly collect data from children; if you believe a
          child has submitted personal data, contact us and we will delete it.
        </p>
      </ProseSection>

      <ProseSection heading="Certificate verification">
        <p>
          A kryptiq certificate contains a signed verification code. Anyone
          who has the code (or scans the QR link) can see the name,
          organisation, course, marks, issue date and expiry date printed on
          the certificate. Share your certificate only with people you are
          comfortable seeing those details.
        </p>
      </ProseSection>

      <ProseSection heading="How long we keep data">
        <p>
          Exam records are kept so certificates can be verified and results
          audited. Contact enquiries are kept while we deal with them and for
          a reasonable period afterwards. You may ask us to delete your
          personal data (see below); deleting an exam record may mean we can
          no longer confirm that result, though a signed certificate code you
          hold will still verify cryptographically unless we revoke it.
        </p>
      </ProseSection>

      <ProseSection heading="Your rights">
        <p>
          Under India&rsquo;s Digital Personal Data Protection Act, 2023 and
          other applicable law, you may ask us for access to, correction of,
          or deletion of your personal data, and you may withdraw consent
          where processing is based on consent. Email{" "}
          <a href="mailto:contact@kryptiq.in" className="text-brand-blue underline-offset-4 hover:underline">
            contact@kryptiq.in
          </a>{" "}
          and we will respond within a reasonable time. If you are unhappy
          with our response, you may complain to the relevant data protection
          authority.
        </p>
      </ProseSection>

      <ProseSection heading="Cookies">
        <p>
          This website does not use advertising or tracking cookies. Your
          browser storage is used for course progress, and a strictly
          necessary cookie keeps administrators signed in to the admin panel.
        </p>
      </ProseSection>

      <ProseSection heading="Security">
        <p>
          Data is transmitted over TLS (HTTPS). Admin access is protected by
          passwords, optional 2-step verification and login lockouts. No
          system is perfectly secure; if you find a vulnerability, please
          report it via our{" "}
          <Link href="/security" className="text-brand-blue underline-offset-4 hover:underline">
            security page
          </Link>
          .
        </p>
      </ProseSection>

      <ProseSection heading="Changes to this policy">
        <p>
          If we change this policy, the new version will be published on this
          page with a new &ldquo;last updated&rdquo; date.
        </p>
      </ProseSection>
    </PageShell>
  );
}
