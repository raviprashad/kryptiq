import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { enquiryTopics } from "@/data/contact";
import { originAllowed } from "@/lib/admin-auth.server";
import { updateStore } from "@/lib/store.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Public contact-form enquiries, stored in the content store and read in
 * the admin panel (Enquiries). Spam guards: honeypot field + per-IP rate
 * limit (per instance). Nothing is emailed automatically.
 */

const hits = new Map<string, number[]>();
const MAX_PER_HOUR = 5;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_HOUR;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  if (!originAllowed(request))
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });

  let body: Record<string, unknown> | null = null;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot: real visitors never fill the hidden "website" field.
  if (typeof body?.website === "string" && body.website.trim()) {
    return NextResponse.json({ ok: true }); // silently drop
  }

  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 120) : "";
  const email = typeof body?.email === "string" ? body.email.trim().slice(0, 200) : "";
  const topicRaw = typeof body?.topic === "string" ? body.topic.trim() : "";
  const topic = (enquiryTopics as readonly string[]).includes(topicRaw)
    ? topicRaw
    : "General";
  const message =
    typeof body?.message === "string" ? body.message.trim().slice(0, 4000) : "";

  const errors: string[] = [];
  if (name.length < 2) errors.push("Please enter your name.");
  if (!EMAIL_RE.test(email)) errors.push("Please enter a valid email address.");
  if (message.length < 10)
    errors.push("Please write a slightly longer message (at least 10 characters).");
  if (errors.length)
    return NextResponse.json(
      { error: "Please fix the following:", errors },
      { status: 422, headers: { "Cache-Control": "no-store" } },
    );

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip))
    return NextResponse.json(
      { error: "Too many messages from this connection. Please email us instead." },
      { status: 429, headers: { "Cache-Control": "no-store" } },
    );

  await updateStore((store) => {
    store.enquiries ??= [];
    store.enquiries.push({
      id: randomUUID(),
      at: new Date().toISOString(),
      name,
      email,
      topic,
      message,
      read: false,
    });
    store.enquiries = store.enquiries.slice(-1000);
  });

  return NextResponse.json(
    { ok: true },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
