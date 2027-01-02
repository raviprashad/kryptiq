"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, CalendarClock, ShieldX } from "lucide-react";

type Certificate = {
  id: string;
  name: string;
  organisation: string;
  course: string;
  score: number;
  total: number;
  percent: number;
  date: string;
  expires?: string;
};

export default function VerifyClient({ initialToken }: { initialToken: string }) {
  const [token, setToken] = useState(initialToken);
  const [busy, setBusy] = useState(Boolean(initialToken));
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);

  async function verify(value: string) {
    const trimmed = value.trim();
    if (!trimmed) {
      setError("Paste the verification code from the certificate.");
      setCertificate(null);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: trimmed }),
      });
      const data = (await res.json()) as {
        valid: boolean;
        expired?: boolean;
        certificate?: Certificate;
        error?: string;
      };
      if (!res.ok || !data.valid || !data.certificate) {
        setCertificate(null);
        setError(data.error ?? "This verification code is not valid.");
        return;
      }
      setCertificate(data.certificate);
      setExpired(Boolean(data.expired));
    } catch {
      setCertificate(null);
      setError("Verification could not be completed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!initialToken) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: initialToken.trim() }),
        });
        const data = (await res.json()) as {
          valid: boolean;
          expired?: boolean;
          certificate?: Certificate;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.valid || !data.certificate) {
          setCertificate(null);
          setError(data.error ?? "This verification code is not valid.");
        } else {
          setCertificate(data.certificate);
          setExpired(Boolean(data.expired));
      setExpired(Boolean(data.expired));
        }
      } catch {
        if (!cancelled) {
          setCertificate(null);
          setError("Verification could not be completed. Please try again.");
        }
      } finally {
        if (!cancelled) setBusy(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialToken]);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-7 sm:p-10">
      <label htmlFor="verify-token" className="block text-sm font-medium">
        Verification code
      </label>
      <textarea
        id="verify-token"
        value={token}
        onChange={(e) => setToken(e.target.value)}
        rows={4}
        placeholder="Paste the full verification code printed on the certificate…"
        className="mt-2 w-full break-all rounded-lg border border-slate-300 bg-white px-4 py-3 font-mono text-xs leading-relaxed text-ink placeholder:font-sans placeholder:text-sm placeholder:text-slate-500"
      />
      <button
        type="button"
        onClick={() => void verify(token)}
        disabled={busy}
        className="mt-5 rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
      >
        {busy ? "Verifying…" : "Verify certificate"}
      </button>

      {error && (
        <p className="mt-6 flex items-start gap-2 text-sm text-rose-700" role="alert">
          <ShieldX size={18} className="mt-0.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      {certificate && (
        <div className="mt-8 rounded-xl border border-emerald-400/30 bg-emerald-400/[0.06] p-6" role="status">
          <p className="flex items-center gap-2 font-semibold text-emerald-200">
            <BadgeCheck size={20} aria-hidden /> Genuine kryptiq certificate
          </p>
          {expired && (
            <p className="mt-3 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
              <CalendarClock size={18} aria-hidden />
              EXPIRED — this certificate was genuine but its validity ended
              {certificate.expires ? ` on ${certificate.expires}` : ""}.
            </p>
          )}
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-600">Name</dt>
              <dd className="mt-0.5 font-medium">{certificate.name}</dd>
            </div>
            <div>
              <dt className="text-slate-600">Organisation / College</dt>
              <dd className="mt-0.5 font-medium">{certificate.organisation}</dd>
            </div>
            <div>
              <dt className="text-slate-600">Course</dt>
              <dd className="mt-0.5 font-medium">{certificate.course}</dd>
            </div>
            <div>
              <dt className="text-slate-600">Marks</dt>
              <dd className="mt-0.5 font-medium">
                {certificate.score} of {certificate.total} ({certificate.percent}%)
              </dd>
            </div>
            <div>
              <dt className="text-slate-600">Date issued</dt>
              <dd className="mt-0.5 font-medium">{certificate.date}</dd>
            </div>
            <div>
              <dt className="text-slate-600">Valid until</dt>
              <dd className="mt-0.5 font-medium">
                {certificate.expires ?? "No expiry"}
                {expired ? " (expired)" : ""}
              </dd>
            </div>
            <div>
              <dt className="text-slate-600">Certificate ID</dt>
              <dd className="mt-0.5 font-medium">{certificate.id}</dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}
