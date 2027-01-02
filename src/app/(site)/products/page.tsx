import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";
import { publicStore } from "@/lib/public-content.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Products",
  description: "kryptiq products — coming soon.",
};

export default async function ProductsPage() {
  const store = await publicStore();
  const section = store.settings.sections.products;
  return (
    <ComingSoon
      eyebrow="Products"
      title="Products, coming soon."
      intro="kryptiq is building security products across AI and cyber security. Details will be published here when they are ready to announce."
      status={section.status}
      liveText={section.text}
    />
  );
}
