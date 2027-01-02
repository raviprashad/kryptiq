"use client";

import { usePathname, useRouter } from "next/navigation";
import { adminBaseFromPathname } from "@/lib/admin-path";
import { useState } from "react";
import type { Certification } from "@/lib/content-types";
import { DeleteButton, ErrorList, adminFetch, btnPrimary, inputClass, labelClass } from "./ui";

export default function CertificationForm({
  initial,
  courses,
  readOnly,
}: {
  initial?: Certification;
  courses: { slug: string; title: string }[];
  readOnly: boolean;
}) {
  const router = useRouter();
  const base = adminBaseFromPathname(usePathname());
  const isNew = !initial;
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    description: initial?.description ?? "",
    validityMonths: initial?.validityMonths ?? 12,
    status: initial?.status ?? "draft",
    courseSlug: initial?.courseSlug ?? courses[0]?.slug ?? "",
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <form
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErrors([]);
        setSaved("");
        try {
          const data = await adminFetch(
            isNew ? "/api/admin/certifications" : `/api/admin/certifications/${initial.id}`,
            { method: isNew ? "POST" : "PUT", body: JSON.stringify(form) },
          );
          const cert = data.certification as Certification;
          setSaved(`Saved “${cert.title}” (${cert.status}).`);
          if (isNew) router.push(`${base}/certifications/${cert.id}`);
          router.refresh();
        } catch (err) {
          setErrors((err as { errors?: string[] }).errors ?? ["Save failed."]);
        } finally {
          setBusy(false);
        }
      }}
    >
      <ErrorList errors={errors} />
      {saved && (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {saved}
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cert-title" className={labelClass}>Certification title</label>
          <input id="cert-title" required value={form.title} disabled={readOnly}
            onChange={(e) => set("title", e.target.value)} className={inputClass}
            placeholder="e.g. Cyber Law Essentials Certificate" />
        </div>
        <div>
          <label htmlFor="cert-slug" className={labelClass}>Slug</label>
          <input id="cert-slug" required value={form.slug} disabled={readOnly}
            onChange={(e) => set("slug", e.target.value)} className={inputClass}
            placeholder="cyber-law-essentials-certificate" pattern="[a-z0-9]+(-[a-z0-9]+)*" />
        </div>
        <div>
          <label htmlFor="cert-course" className={labelClass}>Linked course (exam)</label>
          <select id="cert-course" value={form.courseSlug} disabled={readOnly}
            onChange={(e) => set("courseSlug", e.target.value)} className={inputClass}>
            {courses.map((c) => (
              <option key={c.slug} value={c.slug}>{c.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cert-validity-months" className={labelClass}>
            Certificate validity (months, 0 = no expiry)
          </label>
          <input id="cert-validity-months" type="number" min={0} max={120} step={1}
            value={form.validityMonths} disabled={readOnly}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, validityMonths: Number(e.target.value) }))
            }
            className={inputClass} />
          <p className="mt-1.5 text-xs text-slate-500">
            Expiry date is printed on each new certificate and shown on
            verification. Already-issued certificates keep their own expiry.
          </p>
        </div>
        <div>
          <label htmlFor="cert-status" className={labelClass}>Status</label>
          <select id="cert-status" value={form.status} disabled={readOnly}
            onChange={(e) => set("status", e.target.value)} className={inputClass}>
            <option value="draft">Draft (hidden)</option>
            <option value="published">Published (live)</option>
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="cert-description" className={labelClass}>Description</label>
        <textarea id="cert-description" rows={4} value={form.description} disabled={readOnly}
          onChange={(e) => set("description", e.target.value)} className={inputClass} />
      </div>
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={busy} className={btnPrimary}>
            {busy ? "Saving…" : isNew ? "Create certification" : "Save changes"}
          </button>
          {!isNew && (
            <DeleteButton
              url={`/api/admin/certifications/${initial.id}`}
              label="Delete certification"
              confirmText={`Delete “${initial.title}” permanently? Issued certificates remain verifiable.`}
              redirectTo="/admin/certifications"
            />
          )}
        </div>
      )}
      {readOnly && <p className="text-sm text-slate-500">Your role is read-only.</p>}
    </form>
  );
}
