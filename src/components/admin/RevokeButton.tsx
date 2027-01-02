"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminFetch } from "./ui";

export default function RevokeButton({
  certificateId,
  revoked,
}: {
  certificateId: string;
  revoked: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={busy}
        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
          revoked
            ? "border-emerald-300 text-emerald-700 hover:bg-emerald-50"
            : "border-rose-300 text-rose-700 hover:bg-rose-50"
        }`}
        onClick={async () => {
          const action = revoked ? "un-revoke" : "revoke";
          if (!window.confirm(`${action === "revoke" ? "Revoke" : "Restore"} certificate ${certificateId}? Verification will ${revoked ? "pass again" : "fail"} immediately.`))
            return;
          setBusy(true);
          setError("");
          try {
            await adminFetch("/api/admin/certificates/revoke", {
              method: "POST",
              body: JSON.stringify({ certificateId, revoked: !revoked }),
            });
            router.refresh();
          } catch (e) {
            setError(e instanceof Error ? e.message : "Failed.");
            setBusy(false);
          }
        }}
      >
        {busy ? "Working…" : revoked ? "Restore" : "Revoke"}
      </button>
      {error && <span className="text-xs text-rose-700" role="alert">{error}</span>}
    </span>
  );
}
