import { streamText, Output, createTextStreamResponse, toTextStream } from "ai"
import { quizSchema } from "./schema"
import { getLanguageModel, type AISettings } from "@/lib/ai-providers"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { getStudentContextPrompt } from "@/lib/supabase/context"

export const maxDuration = 30

export async function POST(req: Request) {
  const { topic, count, difficulty, aiSettings }: { topic: string; count: number; difficulty: string; aiSettings?: Partial<AISettings> } = await req.json()

  const safeCount = Math.min(Math.max(Number(count) || 5, 1), 10)
  const level = ["easy", "medium", "hard"].includes(difficulty)
    ? difficulty
    : "medium"

  const model = getLanguageModel(aiSettings)

  let contextNote = ""
  const supabase = await createSupabaseServerClient()
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) {
      contextNote = await getStudentContextPrompt(supabase, user.id)
    }
  }

  const result = streamText({
    model,
    output: Output.object({ schema: quizSchema }),
    prompt: `You are Aria, a friendly anime study companion creating a multiple-choice quiz.

Topic: "${topic}"
Number of questions: ${safeCount}
Difficulty: ${level}

Rules:
- Write exactly ${safeCount} questions appropriate for ${level} difficulty.
- Each question has exactly 4 distinct options with only one correct answer.
- Make wrong options plausible, not obviously silly.
- Keep explanations short, clear, and encouraging.
- Cover a range of subtopics so the set feels well-rounded.${contextNote}`,
  })

  return createTextStreamResponse({
    stream: toTextStream({ stream: result.stream }),
  })
}
