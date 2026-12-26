import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";

export const metadata: Metadata = {
  title: "Careers",
  description: "Careers at kryptiq — coming soon.",
};

export default function CareersPage() {
  return (
    <ComingSoon
      eyebrow="Careers"
      title="Careers, coming soon."
      intro="There are no open roles published yet. When we start hiring, opportunities to join kryptiq will be listed here."
    />
  );
}
