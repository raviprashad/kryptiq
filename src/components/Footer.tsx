import Link from "next/link";
import { navItems, site } from "@/data/site";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-base font-semibold">kryptiq</p>
          <p className="mt-1 text-sm text-slate-600">{site.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition hover:text-brand-blue">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/verify" className="transition hover:text-brand-blue">
                Verify certificate
              </Link>
            </li>
            {[
              ["FAQ", "/faq"],
              ["Security", "/security"],
              ["Privacy", "/privacy"],
              ["Terms", "/terms"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="transition hover:text-brand-blue">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-slate-200">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-slate-500 sm:px-8">
          © {new Date().getFullYear()} kryptiq. Courses and certifications are one
          part of what we do, alongside our products and services.
        </p>
      </div>
    </footer>
  );
}
