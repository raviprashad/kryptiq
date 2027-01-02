"use client";

import { useState } from "react";
import type { SiteSettings } from "@/lib/content-types";
import { ErrorList, adminFetch, btnPrimary, inputClass, labelClass } from "./ui";

const SECTIONS = [
  ["products", "Products"],
  ["services", "Services"],
  ["careers", "Careers"],
  ["contact", "Contact"],
] as const;

export default function SettingsForm({
  initial,
  readOnly,
}: {
  initial: SiteSettings;
  readOnly: boolean;
}) {
  const [sections, setSections] = useState(initial.sections);
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="space-y-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErrors([]);
        setSaved("");
        try {
          await adminFetch("/api/admin/settings", {
            method: "PUT",
            body: JSON.stringify({ sections }),
          });
          setSaved("Settings saved. Public pages update immediately.");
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
      {SECTIONS.map(([key, label]) => (
        <fieldset key={key} className="rounded-xl border border-slate-200 p-5">
          <legend className="px-1 text-sm font-semibold">{label} section</legend>
          <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
            <div>
              <label htmlFor={`section-${key}-status`} className={labelClass}>Status</label>
              <select
                id={`section-${key}-status`}
                value={sections[key].status}
                disabled={readOnly}
                onChange={(e) =>
                  setSections((prev) => ({
                    ...prev,
                    [key]: { ...prev[key], status: e.target.value as "live" | "coming-soon" },
                  }))
                }
                className={inputClass}
              >
                <option value="coming-soon">Coming soon</option>
                <option value="live">Live</option>
              </select>
            </div>
            <div>
              <label htmlFor={`section-${key}-text`} className={labelClass}>
                Live page text (shown instead of the coming-soon intro)
              </label>
              <textarea
                id={`section-${key}-text`}
                rows={3}
                value={sections[key].text}
                disabled={readOnly}
                onChange={(e) =>
                  setSections((prev) => ({
                    ...prev,
                    [key]: { ...prev[key], text: e.target.value },
                  }))
                }
                className={inputClass}
                placeholder={`Write the ${label.toLowerCase()} page introduction…`}
              />
            </div>
          </div>
        </fieldset>
      ))}
      {!readOnly && (
        <button type="submit" disabled={busy} className={btnPrimary}>
          {busy ? "Saving…" : "Save settings"}
        </button>
      )}
      {readOnly && <p className="text-sm text-slate-500">Your role is read-only.</p>}
    </form>
  );
}
