import { NextResponse } from "next/server";
import { examQuestions, PASS_MARK_PERCENT } from "@/lib/exam-questions.server";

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
 * Serves the final exam WITHOUT answers. Question and option order are
 * shuffled per attempt. Scoring happens server-side in /api/exam/submit.
 */
export async function GET() {
  const questions = shuffle(examQuestions).map((q) => ({
    id: q.id,
    question: q.question,
    options: shuffle(q.options),
  }));

  return NextResponse.json(
    {
      totalQuestions: questions.length,
      passMarkPercent: PASS_MARK_PERCENT,
      negativeMarking: false,
      questions,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
