import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact kryptiq — coming soon.",
};

export default function ContactPage() {
  return (
    <ComingSoon
      eyebrow="Contact"
      title="Contact, coming soon."
      intro="Our public contact channels are being set up and will be published here. Until then, this page intentionally has no form — we would rather not collect messages we cannot yet answer properly."
    />
  );
}
