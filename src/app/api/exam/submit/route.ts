import { NextResponse } from "next/server";
import { examQuestions, PASS_MARK_PERCENT } from "@/lib/exam-questions.server";
import { issueCertificate } from "@/lib/certificate.server";
import { saveRecord } from "@/lib/records.server";
import { validateCandidate } from "@/lib/candidate";
import { course } from "@/data/site";

export const dynamic = "force-dynamic";

/**
 * Scores the exam server-side and records the attempt. The certificate token
 * contains no email or contact number.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { details, answers, declaration } = (body ?? {}) as {
    details?: unknown;
    answers?: unknown;
    declaration?: unknown;
  };

  const { details: candidate, errors } = validateCandidate(details);
  if (!candidate) {
    return NextResponse.json(
      { error: "Please correct your details.", fieldErrors: errors },
      { status: 422 },
    );
  }
  if (declaration !== true) {
    return NextResponse.json(
      { error: "Please confirm the declaration before submitting." },
      { status: 422 },
    );
  }
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
    return NextResponse.json({ error: "Answers are missing." }, { status: 400 });
  }

  const submitted = answers as Record<string, unknown>;
  let score = 0;
  for (const q of examQuestions) {
    if (submitted[q.id] === q.correctOption) score += 1;
  }
  const total = examQuestions.length;
  const percent = Math.round((score / total) * 100);
  const passed = percent >= PASS_MARK_PERCENT;

  const issued = passed
    ? issueCertificate({
        name: candidate.name,
        organisation: candidate.organisation,
        course: course.title,
        score,
        total,
      })
    : null;

  // Every submitted attempt is recorded, pass or fail.
  try {
    await saveRecord({
      takenAt: new Date().toISOString(),
      ...candidate,
      course: course.title,
      score,
      total,
      percent,
      passed,
      certificateId: issued?.payload.id ?? "",
    });
  } catch (error) {
    console.error("[kryptiq] Could not save exam record", (error as Error).message);
    return NextResponse.json(
      { error: "We could not save your attempt. Please submit again." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      passed,
      score,
      total,
      percent,
      passMarkPercent: PASS_MARK_PERCENT,
      ...(issued && { certificate: { ...issued.payload, token: issued.token } }),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
