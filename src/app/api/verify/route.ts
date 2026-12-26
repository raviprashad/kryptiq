import { NextResponse } from "next/server";
import { verifyCertificateToken } from "@/lib/certificate.server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ valid: false, error: "Invalid request." }, { status: 400 });
  }
  const token = (body as { token?: unknown })?.token;
  const payload = typeof token === "string" ? verifyCertificateToken(token) : null;
  if (!payload) {
    return NextResponse.json(
      { valid: false, error: "This verification code is not valid." },
      { status: 422, headers: { "Cache-Control": "no-store" } },
    );
  }
  return NextResponse.json(
    { valid: true, certificate: payload },
    { headers: { "Cache-Control": "no-store" } },
  );
}
