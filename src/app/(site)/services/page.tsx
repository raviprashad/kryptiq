import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";
import { publicStore } from "@/lib/public-content.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
  description: "kryptiq services — coming soon.",
};

export default async function ServicesPage() {
  const store = await publicStore();
  const section = store.settings.sections.services;
  return (
    <ComingSoon
      eyebrow="Services"
      title="Services, coming soon."
      intro="We are preparing service offerings in the areas below. They are not open for engagement yet — full details will appear here at launch."
      areas={["AI security", "Cyber law", "Security consulting"]}
      status={section.status}
      liveText={section.text}
    />
  );
}
