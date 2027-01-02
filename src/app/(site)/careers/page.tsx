import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";
import { publicStore } from "@/lib/public-content.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Careers",
  description: "kryptiq careers — coming soon.",
};

export default async function CareersPage() {
  const store = await publicStore();
  const section = store.settings.sections.careers;
  return (
    <ComingSoon
      eyebrow="Careers"
      title="Careers, coming soon."
      intro="There are no open roles published yet. When we start hiring, opportunities to join kryptiq will be listed here."
      status={section.status}
      liveText={section.text}
    />
  );
}
