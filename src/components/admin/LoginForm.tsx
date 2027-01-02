"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { adminBaseFromPathname } from "@/lib/admin-path";
import { ErrorList, adminFetch, btnPrimary, inputClass, labelClass } from "./ui";

export default function LoginForm() {
  const router = useRouter();
  const base = adminBaseFromPathname(usePathname());
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [needsCode, setNeedsCode] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErrors([]);
        try {
          await adminFetch("/api/admin/login", {
            method: "POST",
            body: JSON.stringify({ username, password, code }),
          });
          router.push(base);
          router.refresh();
        } catch (err) {
          const data = (err as { data?: { requiresTotp?: boolean } }).data;
          if (data?.requiresTotp) setNeedsCode(true);
          setErrors((err as { errors?: string[] }).errors ?? ["Sign-in failed."]);
          setBusy(false);
        }
      }}
    >
      <ErrorList errors={errors} />
      <div>
        <label htmlFor="admin-username" className={labelClass}>Username</label>
        <input
          id="admin-username"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className={inputClass}
          required
        />
      </div>
      <div>
        <label htmlFor="admin-password" className={labelClass}>Password</label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
          required
        />
      </div>
      {needsCode && (
        <div>
          <label htmlFor="admin-code" className={labelClass}>
            Authenticator code (6 digits)
          </label>
          <input
            id="admin-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]{6,7}"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className={inputClass}
            placeholder="123456"
            autoFocus
            required
          />
          <p className="mt-1.5 text-xs text-slate-500">
            2-step verification is on for this account. Open your authenticator
            app and enter the current code.
          </p>
        </div>
      )}
      <button type="submit" disabled={busy} className={`${btnPrimary} w-full justify-center`}>
        {busy ? "Signing in…" : needsCode ? "Verify and sign in" : "Sign in"}
      </button>
      <p className="text-xs leading-relaxed text-slate-500">
        The bootstrap superadmin username is <code>admin</code>; its password is the
        ADMIN_PASSWORD set in the hosting environment.
      </p>
    </form>
  );
}
