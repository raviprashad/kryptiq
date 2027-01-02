import TwoFactorSettings from "@/components/admin/TwoFactorSettings";
import { Card } from "@/components/admin/ui";
import { currentAdmin, totpStateFor } from "@/lib/admin-auth.server";
import { adminSecretPath } from "@/lib/admin-path.server";
import { getStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";

export default async function AdminSecurityPage() {
  const [user, store] = await Promise.all([currentAdmin(), getStore()]);
  const state = user ? totpStateFor(store, user.username) : {};
  const secretPath = adminSecretPath();
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Security</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Protect your admin account with 2-step verification, and see how this
        panel is exposed.
      </p>
      <div className="mt-8 space-y-6">
        <Card title="2-step verification (authenticator app)">
          <TwoFactorSettings
            enabled={Boolean(state.secretEnc)}
            enabledAt={state.enabledAt ?? null}
            username={user?.username ?? ""}
          />
        </Card>
        <Card title="Panel exposure">
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
            <li>
              Panel address:{" "}
              {secretPath ? (
                <>
                  secret path is <strong>on</strong> — the panel answers only
                  under your private path and <code>/admin</code> returns 404.
                </>
              ) : (
                <>
                  the panel is at the guessable <code>/admin</code>. Set{" "}
                  <code>ADMIN_SECRET_PATH</code> in the hosting environment
                  (e.g. <code>console-7f3ka9</code>) and redeploy to move it
                  to a private path; <code>/admin</code> will then return 404.
                </>
              )}
            </li>
            <li>
              Login lockout: 5 failed attempts lock an account from that
              connection for 30 minutes.
            </li>
            <li>
              Sessions are signed, httpOnly cookies (12 hours); roles are
              re-checked on every request.
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
