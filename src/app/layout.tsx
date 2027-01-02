import type { Metadata } from "next";
import type { ReactNode } from "react";
import { site } from "@/data/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — AI, Cyber Law & Security`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: [
    "kryptiq",
    "AI security",
    "cyber law",
    "cyber security",
    "AI Security 101",
    "LLM security",
    "prompt injection",
  ],
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — AI, Cyber Law & Security`,
    description: site.description,
    url: "/",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "kryptiq: security and law for the age of AI.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — AI, Cyber Law & Security`,
    description: site.description,
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
