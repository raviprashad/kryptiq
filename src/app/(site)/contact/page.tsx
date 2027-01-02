import type { Metadata } from "next";
import { Mail } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import PageShell from "@/components/PageShell";
import { contactEmails } from "@/data/contact";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact kryptiq — general, support, sales, careers and security email addresses, plus an enquiry form.",
};

export default function ContactPage() {
  return (
    <PageShell
      eyebrow="Contact"
      title="Talk to kryptiq."
      intro="Write to the address that fits your question, or send the form below and we will route it."
    >
      <ul className="grid gap-4 sm:grid-cols-2">
        {contactEmails.map((item) => (
          <li key={item.email} className="rounded-xl border border-slate-200 p-6">
            <p className="flex items-center gap-2 font-semibold">
              <Mail size={17} className="text-brand-blue" aria-hidden />
              {item.label}
            </p>
            <a
              href={`mailto:${item.email}`}
              className="mt-2 block font-medium text-brand-blue underline-offset-4 hover:underline"
            >
              {item.email}
            </a>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.purpose}</p>
          </li>
        ))}
      </ul>

      <h2 className="mt-14 text-2xl font-semibold tracking-tight">Send an enquiry</h2>
      <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">
        Prefer a form? Tell us what you need and we will reply by email.
      </p>
      <div className="mt-6">
        <ContactForm />
      </div>
    </PageShell>
  );
}
