"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorList, adminFetch, btnGhost, btnPrimary, inputClass, labelClass } from "./ui";

export default function TwoFactorSettings({
  enabled,
  enabledAt,
  username,
}: {
  enabled: boolean;
  enabledAt: string | null;
  username: string;
}) {
  const router = useRouter();
  const [setup, setSetup] = useState<{ secret: string; qrDataUrl: string } | null>(null);
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function act(body: Record<string, unknown>) {
    setBusy(true);
    setErrors([]);
    setNotice("");
    try {
      const data = await adminFetch("/api/admin/2fa", {
        method: "POST",
        body: JSON.stringify(body),
      });
      return data;
    } catch (err) {
      setErrors((err as { errors?: string[] }).errors ?? ["Something went wrong."]);
      return null;
    } finally {
      setBusy(false);
    }
  }

  if (enabled) {
    return (
      <div className="space-y-5">
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          2-step verification is <strong>on</strong> for {username}
          {enabledAt
            ? ` (since ${new Date(enabledAt).toLocaleDateString("en-IN", { dateStyle: "medium" })})`
            : ""}
          . Signing in needs your password plus a code from your authenticator app.
        </p>
        <ErrorList errors={errors} />
        <div className="max-w-sm">
          <label htmlFor="totp-disable-code" className={labelClass}>
            Current authenticator code (to turn off)
          </label>
          <input
            id="totp-disable-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className={inputClass}
            placeholder="123456"
          />
        </div>
        <button
          type="button"
          disabled={busy || code.trim().length < 6}
          className={btnGhost}
          onClick={async () => {
            const data = await act({ action: "disable", code });
            if (data) {
              setCode("");
              router.refresh();
            }
          }}
        >
          Turn off 2-step verification
        </button>
        <p className="text-xs leading-relaxed text-slate-500">
          Lost your authenticator? A superadmin can reset your 2FA under Admin
          users; you then sign in with your password and enrol again here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="alert">
        2-step verification is <strong>off</strong> for {username}. Anyone who
        learns the password can open this panel. Turn it on — it takes a minute.
      </p>
      <ErrorList errors={errors} />
      {notice && (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </p>
      )}
      {!setup ? (
        <button
          type="button"
          disabled={busy}
          className={btnPrimary}
          onClick={async () => {
            const data = await act({ action: "setup" });
            if (data) {
              setSetup({
                secret: data.secret as string,
                qrDataUrl: data.qrDataUrl as string,
              });
            }
          }}
        >
          {busy ? "Preparing…" : "Set up authenticator app"}
        </button>
      ) : (
        <div className="space-y-5">
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
            <li>Install an authenticator app (Google Authenticator, Microsoft Authenticator, Authy…).</li>
            <li>Scan this QR code with the app — or type the secret key below.</li>
            <li>Enter the 6-digit code the app shows, then confirm.</li>
          </ol>
          {/* QR is a data URL generated on our server for this enrolment. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={setup.qrDataUrl}
            alt="QR code to enrol your authenticator app"
            width={240}
            height={240}
            className="rounded-lg border border-slate-200 bg-white p-2"
          />
          <p className="text-sm text-slate-600">
            Secret key:{" "}
            <code className="break-all rounded bg-slate-100 px-2 py-1 font-mono text-xs">
              {setup.secret}
            </code>
          </p>
          <div className="max-w-sm">
            <label htmlFor="totp-confirm-code" className={labelClass}>
              Code from the app
            </label>
            <input
              id="totp-confirm-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className={inputClass}
              placeholder="123456"
              autoFocus
            />
          </div>
          <button
            type="button"
            disabled={busy || code.trim().length < 6}
            className={btnPrimary}
            onClick={async () => {
              const data = await act({ action: "confirm", code });
              if (data) {
                setSetup(null);
                setCode("");
                setNotice("2-step verification is now on.");
                router.refresh();
              }
            }}
          >
            {busy ? "Confirming…" : "Confirm and turn on"}
          </button>
        </div>
      )}
    </div>
  );
}
