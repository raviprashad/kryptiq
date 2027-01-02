"use client";

import { usePathname, useRouter } from "next/navigation";
import { adminApiUrl, adminBaseFromPathname } from "@/lib/admin-path";
import { useState, type ReactNode } from "react";

export const inputClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400";
export const labelClass = "block text-sm font-medium text-slate-800";
export const btnPrimary =
  "inline-flex items-center gap-2 rounded-full bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";
export const btnGhost =
  "inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-medium transition hover:border-brand-blue/50 disabled:cursor-not-allowed disabled:opacity-50";

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      {title && <h2 className="mb-4 text-base font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

export function ErrorList({ errors }: { errors: string[] }) {
  if (!errors.length) return null;
  return (
    <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
      <ul className="list-disc space-y-1 pl-5">
        {errors.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
    </div>
  );
}

export async function adminFetch(url: string, init?: RequestInit) {
  const res = await fetch(adminApiUrl(url, window.location.pathname), {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    errors?: string[];
    [key: string]: unknown;
  };
  if (!res.ok) {
    const list = data.errors?.length ? data.errors : [data.error ?? `Request failed (${res.status}).`];
    throw Object.assign(new Error(list.join(" ")), { errors: list, data });
  }
  return data;
}

export function DeleteButton({
  url,
  label,
  confirmText,
  redirectTo,
}: {
  url: string;
  label: string;
  confirmText: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={busy}
        className="rounded-full border border-rose-300 px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
        onClick={async () => {
          if (!window.confirm(confirmText)) return;
          setBusy(true);
          setError("");
          try {
            await adminFetch(url, { method: "DELETE" });
            if (redirectTo) router.push(redirectTo.replace(/^\/admin(?=\/|$)/, adminBaseFromPathname(pathname)));
            router.refresh();
          } catch (e) {
            setError(e instanceof Error ? e.message : "Delete failed.");
            setBusy(false);
          }
        }}
      >
        {busy ? "Deleting…" : label}
      </button>
      {error && <span className="text-xs text-rose-700" role="alert">{error}</span>}
    </span>
  );
}

export function LogoutButton() {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <button
      type="button"
      className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium transition hover:border-brand-blue/50"
      onClick={async () => {
        await fetch(adminApiUrl("/api/admin/logout", pathname), { method: "POST" }).catch(() => undefined);
        router.push(`${adminBaseFromPathname(pathname)}/login`);
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}
