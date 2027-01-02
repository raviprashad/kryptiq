"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorList, adminFetch, btnPrimary, inputClass, labelClass } from "./ui";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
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
            body: JSON.stringify({ username, password }),
          });
          router.push("/admin");
          router.refresh();
        } catch (err) {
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
      <button type="submit" disabled={busy} className={`${btnPrimary} w-full justify-center`}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-xs leading-relaxed text-slate-500">
        The bootstrap superadmin username is <code>admin</code>; its password is the
        ADMIN_PASSWORD set in the hosting environment.
      </p>
    </form>
  );
}
