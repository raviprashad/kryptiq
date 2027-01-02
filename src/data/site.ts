export const site = {
  name: "kryptiq",
  tagline: "AI, cyber law and security.",
  description:
    "kryptiq is a company working in artificial intelligence, cyber law and security — building products, delivering services, and offering courses and certifications.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

export const navItems = [
  { label: "Products", href: "/products" },
  { label: "Services", href: "/services" },
  { label: "Courses", href: "/courses" },
  { label: "Certifications", href: "/certifications" },
  { label: "Insights", href: "/insights" },
  { label: "About", href: "/about" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
] as const;

export const course = {
  slug: "ai-security-101",
  title: "AI Security 101",
  href: "/courses/ai-security-101",
  examHref: "/courses/ai-security-101/exam",
  summary:
    "A free, open foundation course on securing AI systems — prompt injection, data risks, model attacks, LLM application security, governance and incident response — ending with a certificate exam.",
  passMarkPercent: 80,
  examQuestionCount: 25,
  moduleCount: 10,
} as const;
