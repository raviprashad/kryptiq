"use client";

import { useState } from "react";
import { enquiryTopics } from "@/data/contact";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400";
const labelClass = "block text-sm font-medium text-slate-800";

export default function ContactForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "General",
    message: "",
    website: "", // honeypot — humans leave this empty
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  if (sent) {
    return (
      <p
        role="status"
        className="rounded-xl border border-emerald-200 bg-emerald-50 px-6 py-8 text-emerald-900"
      >
        <strong>Message received.</strong> Thank you — we read every enquiry and
        will reply to your email address. For anything urgent, write to{" "}
        <a href="mailto:contact@kryptiq.in" className="underline underline-offset-4">
          contact@kryptiq.in
        </a>
        .
      </p>
    );
  }

  return (
    <form
      className="space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErrors([]);
        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
          });
          const data = (await res.json().catch(() => ({}))) as {
            error?: string;
            errors?: string[];
          };
          if (!res.ok) {
            setErrors(data.errors?.length ? data.errors : [data.error ?? "Could not send. Please email us instead."]);
            return;
          }
          setSent(true);
        } catch {
          setErrors(["Could not send. Please email us at contact@kryptiq.in instead."]);
        } finally {
          setBusy(false);
        }
      }}
    >
      {errors.length > 0 && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <ul className="list-disc space-y-1 pl-5">
            {errors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={labelClass}>Your name</label>
          <input
            id="contact-name"
            required
            autoComplete="name"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className={labelClass}>Your email</label>
          <input
            id="contact-email"
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <label htmlFor="contact-topic" className={labelClass}>Topic</label>
        <select
          id="contact-topic"
          value={form.topic}
          onChange={(e) => set("topic", e.target.value)}
          className={inputClass}
        >
          {enquiryTopics.map((topic) => (
            <option key={topic} value={topic}>{topic}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="contact-message" className={labelClass}>Message</label>
        <textarea
          id="contact-message"
          required
          rows={6}
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
          className={inputClass}
          placeholder="How can we help?"
        />
      </div>
      {/* Honeypot: hidden from people, filled by bots. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => set("website", e.target.value)}
        />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
      >
        {busy ? "Sending…" : "Send enquiry"}
      </button>
      <p className="text-xs leading-relaxed text-slate-500">
        We use your details only to reply to this enquiry. See our{" "}
        <a href="/privacy" className="underline underline-offset-4">Privacy Policy</a>.
      </p>
    </form>
  );
}
