import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";
import { publicStore } from "@/lib/public-content.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "kryptiq contact — coming soon.",
};

export default async function ContactPage() {
  const store = await publicStore();
  const section = store.settings.sections.contact;
  return (
    <ComingSoon
      eyebrow="Contact"
      title="Contact, coming soon."
      intro="Our public contact channels are being set up and will be published here. Until then, this page intentionally has no form — we would rather not collect messages we cannot yet answer properly."
      status={section.status}
      liveText={section.text}
    />
  );
}
