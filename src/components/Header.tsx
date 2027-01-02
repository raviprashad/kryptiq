"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { navItems } from "@/data/site";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="kryptiq home">
          <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-white">
            <Image
              src="/logo-white.png"
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
              priority
            />
          </span>
          <span className="text-lg font-semibold tracking-tight">kryptiq</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`text-sm transition hover:text-brand-blue ${
                isActive(item.href) ? "font-semibold text-ink" : "text-slate-600"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/verify"
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium transition hover:border-brand-blue/50"
          >
            Verify certificate
          </Link>
        </nav>

        <button
          type="button"
          className="rounded-lg p-2 text-slate-800 md:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <nav aria-label="Mobile" className="border-t border-slate-200 px-5 py-4 md:hidden">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`block rounded-lg px-3 py-2.5 text-base ${
                    isActive(item.href)
                      ? "bg-slate-100 font-semibold text-ink"
                      : "text-slate-800"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/verify"
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-base font-medium text-brand-blue"
              >
                Verify certificate
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
