import type { SupabaseClient } from "@supabase/supabase-js"

/**
 * Fetches the authenticated student's progress and recent activity from Supabase
 * and formats it as a concise context block for Aria's system prompt.
 */
export async function getStudentContextPrompt(
  supabase: SupabaseClient,
  userId: string
): Promise<string> {
  const [profileRes, quizzesRes, focusRes] = await Promise.all([
    supabase
      .from("study_profiles")
      .select(
        "display_name, focus_minutes, sessions_completed, quizzes_taken, questions_answered, correct_answers, streak, last_active_date"
      )
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("quiz_attempts")
      .select("topic, difficulty, score, total, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("focus_sessions")
      .select("minutes, preset, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(3),
  ])

  const profile = profileRes.data
  const quizzes = quizzesRes.data ?? []
  const sessions = focusRes.data ?? []

  if (!profile && quizzes.length === 0 && sessions.length === 0) {
    return ""
  }

  const lines: string[] = ["\n\n[Student Context from Database]"]

  if (profile) {
    const accuracy =
      profile.questions_answered > 0
        ? Math.round((profile.correct_answers / profile.questions_answered) * 100)
        : 0
    lines.push(
      `- Name: ${profile.display_name || "Student"}`,
      `- Current day streak: ${profile.streak} day(s) (last active: ${profile.last_active_date})`,
      `- Total focus time: ${profile.focus_minutes} minutes across ${profile.sessions_completed} Pomodoro session(s)`,
      `- Quizzes completed: ${profile.quizzes_taken} (${profile.correct_answers}/${profile.questions_answered} questions correct, ${accuracy}% accuracy)`
    )
  }

  if (quizzes.length > 0) {
    lines.push("- Recent quizzes:")
    for (const q of quizzes) {
      lines.push(`  * "${q.topic}" (${q.difficulty}): ${q.score}/${q.total}`)
    }
  }

  if (sessions.length > 0) {
    const recentFocus = sessions.map((s) => `${s.minutes}m (${s.preset})`).join(", ")
    lines.push(`- Recent focus sessions: ${recentFocus}`)
  }

  lines.push(
    "Use this context naturally when helpful (e.g., referencing what they recently studied, celebrating their streak, or tailoring explanations to weak spots), without awkwardly dumping raw stats unless asked."
  )

  return lines.join("\n")
}
