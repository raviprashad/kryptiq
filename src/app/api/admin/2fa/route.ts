import QRCode from "qrcode";
import { setTotpState, totpStateFor } from "@/lib/admin-auth.server";
import { guard, guardMutation, json, readJson } from "@/lib/admin-api.server";
import { audit, getStore, updateStore } from "@/lib/store.server";
import {
  decryptSecret,
  encryptSecret,
  generateTotpSecret,
  otpauthUrl,
  verifyTotp,
} from "@/lib/totp.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** 2-step verification status for the signed-in admin. */
export async function GET() {
  const { user, response } = await guard("viewer");
  if (response) return response;
  const store = await getStore();
  const state = totpStateFor(store, user.username);
  return json({
    enabled: Boolean(state.secretEnc),
    enabledAt: state.enabledAt ?? null,
    username: user.username,
  });
}

/**
 * Actions:
 * - setup:   create a pending secret, return it + QR for the authenticator app
 * - confirm: verify a code against the pending secret and switch 2FA on
 * - disable: verify a current code and switch 2FA off
 */
export async function POST(request: Request) {
  const { user, response } = await guardMutation(request, "viewer");
  if (response) return response;
  const body = (await readJson(request)) as {
    action?: unknown;
    code?: unknown;
  } | null;
  const action = typeof body?.action === "string" ? body.action : "";
  const code = typeof body?.code === "string" ? body.code.trim() : "";

  if (action === "setup") {
    const secret = generateTotpSecret();
    try {
      await updateStore((store) => {
      const state = totpStateFor(store, user.username);
      if (state.secretEnc) {
        throw Object.assign(new Error("validation"), {
          errors: ["2-step verification is already on. Turn it off first to re-enrol."],
        });
      }
        setTotpState(store, user.username, {
          ...state,
          pendingEnc: encryptSecret(secret),
        });
      });
    } catch (error) {
      const errors = (error as { errors?: string[] }).errors;
      if (errors) return json({ error: "Please fix the following:", errors }, 422);
      throw error;
    }
    const qrDataUrl = await QRCode.toDataURL(otpauthUrl(user.username, secret), {
      width: 240,
      margin: 1,
    });
    return json({ secret, qrDataUrl });
  }

  if (action === "confirm") {
    try {
      await updateStore((store) => {
        const state = totpStateFor(store, user.username);
        const pending = decryptSecret(state.pendingEnc);
        if (!pending)
          throw Object.assign(new Error("validation"), {
            errors: ["Start enrolment first, then enter the code."],
          });
        if (!verifyTotp(pending, code))
          throw Object.assign(new Error("validation"), {
            errors: ["That code is not correct. Check the app and try again."],
          });
        setTotpState(store, user.username, {
          secretEnc: state.pendingEnc,
          enabledAt: new Date().toISOString(),
        });
        audit(store, user.username, "2fa.enable", "2-step verification enabled");
      });
    } catch (error) {
      const errors = (error as { errors?: string[] }).errors;
      if (errors) return json({ error: "Please fix the following:", errors }, 422);
      throw error;
    }
    return json({ enabled: true });
  }

  if (action === "disable") {
    try {
      await updateStore((store) => {
        const state = totpStateFor(store, user.username);
        const secret = decryptSecret(state.secretEnc);
        if (!secret)
          throw Object.assign(new Error("validation"), {
            errors: ["2-step verification is not on."],
          });
        if (!verifyTotp(secret, code))
          throw Object.assign(new Error("validation"), {
            errors: ["Enter a current code from your authenticator app to turn 2FA off."],
          });
        setTotpState(store, user.username, {});
        audit(store, user.username, "2fa.disable", "2-step verification disabled");
      });
    } catch (error) {
      const errors = (error as { errors?: string[] }).errors;
      if (errors) return json({ error: "Please fix the following:", errors }, 422);
      throw error;
    }
    return json({ enabled: false });
  }

  return json({ error: "Unknown action." }, 422);
}
