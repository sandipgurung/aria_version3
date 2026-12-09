"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import type { User } from "@supabase/supabase-js"
import { DEFAULT_AI_SETTINGS, type AISettings } from "@/lib/ai-providers"
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client"

export type StudyStats = {
  focusMinutes: number
  sessionsCompleted: number
  quizzesTaken: number
  questionsAnswered: number
  correctAnswers: number
  streak: number
  lastActiveDate: string
}

export type QuizAttempt = {
  id: string
  topic: string
  difficulty: string
  score: number
  total: number
  created_at: string
}

type StudyContextValue = {
  user: User | null
  authLoading: boolean
  supabaseEnabled: boolean
  displayName: string
  stats: StudyStats
  recentQuizzes: QuizAttempt[]
  addFocusMinutes: (mins: number) => void
  completeSession: (mins?: number, preset?: string) => void
  recordQuiz: (correct: number, total: number, topic?: string, difficulty?: string) => void
  signOut: () => Promise<void>
  aiSettings: AISettings
  updateAiSettings: (settings: Partial<AISettings>) => void
}

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10)
}

function computeNextStreak(currentStreak: number, lastActiveDate: string): { streak: number; today: string } {
  const today = getTodayDateString()
  if (!lastActiveDate) return { streak: Math.max(currentStreak, 1), today }
  if (lastActiveDate === today) return { streak: Math.max(currentStreak, 1), today }

  const last = new Date(`${lastActiveDate}T00:00:00Z`)
  const now = new Date(`${today}T00:00:00Z`)
  const diffDays = Math.round((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 1) {
    return { streak: currentStreak + 1, today }
  }
  return { streak: 1, today }
}

const defaultStats: StudyStats = {
  focusMinutes: 0,
  sessionsCompleted: 0,
  quizzesTaken: 0,
  questionsAnswered: 0,
  correctAnswers: 0,
  streak: 1,
  lastActiveDate: getTodayDateString(),
}

const StudyContext = createContext<StudyContextValue | null>(null)

export function StudyProvider({ children }: { children: ReactNode }) {
  const supabaseEnabled = isSupabaseConfigured()
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(supabaseEnabled)
  const [displayName, setDisplayName] = useState("")
  const [stats, setStats] = useState<StudyStats>(defaultStats)
  const [recentQuizzes, setRecentQuizzes] = useState<QuizAttempt[]>([])
  const [aiSettings, setAiSettings] = useState<AISettings>(DEFAULT_AI_SETTINGS)

  useEffect(() => {
    try {
      const saved = localStorage.getItem("aria_ai_settings")
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.provider === "ollama") {
          parsed.provider = "groq"
        }
        if (parsed.geminiModel === "gemini-3.6-flash" || parsed.geminiModel === "gemini-2.5-flash") {
          parsed.geminiModel = "gemini-3.5-flash-lite"
        }
        setAiSettings((prev) => ({ ...prev, ...parsed }))
      }
    } catch {}
  }, [])

  const loadUserData = useCallback(async (activeUser: User) => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) return

    const [profileRes, quizzesRes] = await Promise.all([
      supabase
        .from("study_profiles")
        .select(
          "display_name, focus_minutes, sessions_completed, quizzes_taken, questions_answered, correct_answers, streak, last_active_date"
        )
        .eq("id", activeUser.id)
        .maybeSingle(),
      supabase
        .from("quiz_attempts")
        .select("id, topic, difficulty, score, total, created_at")
        .eq("user_id", activeUser.id)
        .order("created_at", { ascending: false })
        .limit(5),
    ])

    if (profileRes.data) {
      const p = profileRes.data
      setDisplayName(p.display_name || activeUser.email?.split("@")[0] || "Student")
      setStats({
        focusMinutes: p.focus_minutes ?? 0,
        sessionsCompleted: p.sessions_completed ?? 0,
        quizzesTaken: p.quizzes_taken ?? 0,
        questionsAnswered: p.questions_answered ?? 0,
        correctAnswers: p.correct_answers ?? 0,
        streak: p.streak ?? 1,
        lastActiveDate: p.last_active_date ?? getTodayDateString(),
      })
    } else {
      const fallbackName =
        (activeUser.user_metadata?.display_name as string | undefined) ||
        activeUser.email?.split("@")[0] ||
        "Student"
      setDisplayName(fallbackName)
      await supabase.from("study_profiles").upsert({
        id: activeUser.id,
        display_name: fallbackName,
      })
    }

    if (quizzesRes.data) {
      setRecentQuizzes(quizzesRes.data)
    }
  }, [])

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      setAuthLoading(false)
      return
    }

    let mounted = true

    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return
      const currentUser = data.user ?? null
      setUser(currentUser)
      setAuthLoading(false)
      if (currentUser) {
        loadUserData(currentUser)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null
      setUser(nextUser)
      setAuthLoading(false)
      if (nextUser) {
        loadUserData(nextUser)
      } else {
        setDisplayName("")
        setStats(defaultStats)
        setRecentQuizzes([])
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [loadUserData])

  const syncProfile = useCallback(
    async (next: StudyStats) => {
      const supabase = getSupabaseBrowserClient()
      if (!supabase || !user) return

      await supabase.from("study_profiles").upsert({
        id: user.id,
        display_name: displayName || user.email?.split("@")[0] || "Student",
        focus_minutes: next.focusMinutes,
        sessions_completed: next.sessionsCompleted,
        quizzes_taken: next.quizzesTaken,
        questions_answered: next.questionsAnswered,
        correct_answers: next.correctAnswers,
        streak: next.streak,
        last_active_date: next.lastActiveDate,
        updated_at: new Date().toISOString(),
      })
    },
    [user, displayName]
  )

  const updateAiSettings = useCallback((newSettings: Partial<AISettings>) => {
    setAiSettings((prev) => {
      const updated = { ...prev, ...newSettings }
      try {
        localStorage.setItem("aria_ai_settings", JSON.stringify(updated))
      } catch {}
      return updated
    })
  }, [])

  const addFocusMinutes = useCallback((mins: number) => {
    setStats((s) => ({ ...s, focusMinutes: s.focusMinutes + mins }))
  }, [])

  const completeSession = useCallback(
    (mins?: number, preset = "Classic") => {
      setStats((s) => {
        const { streak, today } = computeNextStreak(s.streak, s.lastActiveDate)
        const next: StudyStats = {
          ...s,
          sessionsCompleted: s.sessionsCompleted + 1,
          streak,
          lastActiveDate: today,
        }
        syncProfile(next)
        return next
      })

      const supabase = getSupabaseBrowserClient()
      if (supabase && user && mins && mins > 0) {
        supabase
          .from("focus_sessions")
          .insert({
            user_id: user.id,
            minutes: mins,
            preset,
          })
          .then(({ error }) => {
            if (error) console.warn("[Aria] Failed to save focus session:", error.message)
          })
      }
    },
    [syncProfile, user]
  )

  const recordQuiz = useCallback(
    (correct: number, total: number, topic = "General Quiz", difficulty = "medium") => {
      setStats((s) => {
        const { streak, today } = computeNextStreak(s.streak, s.lastActiveDate)
        const next: StudyStats = {
          ...s,
          quizzesTaken: s.quizzesTaken + 1,
          questionsAnswered: s.questionsAnswered + total,
          correctAnswers: s.correctAnswers + correct,
          streak,
          lastActiveDate: today,
        }
        syncProfile(next)
        return next
      })

      const supabase = getSupabaseBrowserClient()
      if (supabase && user) {
        supabase
          .from("quiz_attempts")
          .insert({
            user_id: user.id,
            topic,
            difficulty,
            score: correct,
            total,
          })
          .select("id, topic, difficulty, score, total, created_at")
          .single()
          .then(({ data }) => {
            if (data) {
              setRecentQuizzes((prev) => [data, ...prev].slice(0, 5))
            }
          })
      }
    },
    [syncProfile, user]
  )

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) return
    await supabase.auth.signOut()
  }, [])

  return (
    <StudyContext.Provider
      value={{
        user,
        authLoading,
        supabaseEnabled,
        displayName,
        stats,
        recentQuizzes,
        addFocusMinutes,
        completeSession,
        recordQuiz,
        signOut,
        aiSettings,
        updateAiSettings,
      }}
    >
      {children}
    </StudyContext.Provider>
  )
}

export function useStudy() {
  const ctx = useContext(StudyContext)
  if (!ctx) throw new Error("useStudy must be used within StudyProvider")
  return ctx
}
