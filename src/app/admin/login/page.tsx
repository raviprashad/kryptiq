import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { currentAdmin } from "@/lib/admin-auth.server";
import { adminBasePath } from "@/lib/admin-path.server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default async function AdminLoginPage() {
  if (await currentAdmin()) redirect(adminBasePath());
  return (
    <main className="flex min-h-screen items-center justify-center bg-navy-950 px-5 py-16">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl sm:p-10">
        <div className="flex items-center gap-3">
          <Image src="/logo-white.png" alt="" width={44} height={44} className="h-11 w-11 object-contain" />
          <div>
            <p className="text-lg font-semibold leading-tight">kryptiq</p>
            <p className="text-sm text-slate-500">Admin panel</p>
          </div>
        </div>
        <h1 className="mt-8 text-2xl font-semibold tracking-tight">Sign in</h1>
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
