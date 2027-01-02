import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import {
  Award,
  BookOpen,
  LayoutDashboard,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
  UserCog,
} from "lucide-react";
import { LogoutButton } from "@/components/admin/ui";
import { currentAdmin, hasRole } from "@/lib/admin-auth.server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "kryptiq admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await currentAdmin();
  if (!user) redirect("/admin/login");

  const nav = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, show: true },
    { href: "/admin/participants", label: "Participants", icon: Users, show: true },
    { href: "/admin/courses", label: "Courses", icon: BookOpen, show: true },
    { href: "/admin/certifications", label: "Certifications", icon: Award, show: true },
    { href: "/admin/certificates", label: "Issued certificates", icon: ShieldCheck, show: true },
    { href: "/admin/settings", label: "Site settings", icon: Settings, show: true },
    { href: "/admin/users", label: "Admin users", icon: UserCog, show: hasRole(user, "superadmin") },
    { href: "/admin/audit", label: "Audit log", icon: ScrollText, show: hasRole(user, "superadmin") },
  ].filter((item) => item.show);

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="bg-navy-950 text-white lg:min-h-screen">
        <div className="flex items-center gap-3 px-6 py-5">
          <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-white">
            <Image src="/logo-white.png" alt="" width={40} height={40} className="h-10 w-10 object-contain" />
          </span>
          <div>
            <p className="font-semibold leading-tight">kryptiq</p>
            <p className="text-xs text-slate-300">Admin panel</p>
          </div>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-4 pb-4 lg:flex-col lg:overflow-visible">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              <item.icon size={17} aria-hidden />
              {item.label}
            </Link>
          ))}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 transition hover:bg-white/10 hover:text-white"
          >
            View public site
          </Link>
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
          <p className="text-sm text-slate-600">
            Signed in as <strong className="text-ink">{user.username}</strong>{" "}
            <span className="ml-1 rounded-full bg-brand-blue/10 px-2.5 py-0.5 text-xs font-semibold text-brand-blue">
              {user.role}
            </span>
          </p>
          <LogoutButton />
        </header>
        <main id="main" className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
