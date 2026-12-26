import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";

export const metadata: Metadata = {
  title: "Products",
  description: "kryptiq security products — coming soon.",
};

export default function ProductsPage() {
  return (
    <ComingSoon
      eyebrow="Products"
      title="Products, coming soon."
      intro="kryptiq is building security products across AI and cyber security. Details will be published here when they are ready to announce."
    />
  );
}
