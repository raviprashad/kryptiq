import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";

export const metadata: Metadata = {
  title: "Services",
  description: "kryptiq services in AI security, cyber law and security consulting — coming soon.",
};

export default function ServicesPage() {
  return (
    <ComingSoon
      eyebrow="Services"
      title="Services, coming soon."
      intro="We are preparing service offerings in the areas below. They are not open for engagement yet — full details will appear here at launch."
      areas={["AI security", "Cyber law", "Security consulting"]}
    />
  );
}
