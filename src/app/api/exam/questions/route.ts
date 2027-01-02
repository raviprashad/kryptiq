import { NextResponse } from "next/server";
import { publicStore } from "@/lib/public-content.server";

export const dynamic = "force-dynamic";

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Serves a course's final exam WITHOUT answers. Question and option order
 * are shuffled per attempt. Scoring happens server-side in /api/exam/submit.
 * Defaults to AI Security 101 for backwards compatibility.
 */
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("course") ?? "ai-security-101";
  const store = await publicStore();
  const course = store.courses.find((c) => c.slug === slug && c.status === "published");
  if (!course || course.examQuestions.length === 0) {
    return NextResponse.json({ error: "Exam not found." }, { status: 404 });
  }
  const questions = shuffle(course.examQuestions).map((q) => ({
    id: q.id,
    question: q.question,
    options: shuffle(q.options),
  }));

  return NextResponse.json(
    {
      course: course.slug,
      totalQuestions: questions.length,
      passMarkPercent: course.passMarkPercent,
      negativeMarking: false,
      questions,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
