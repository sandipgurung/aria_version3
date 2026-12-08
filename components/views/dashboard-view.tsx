"use client"

import { AriaMascot } from "@/components/aria-mascot"
import { useStudy } from "@/components/study-provider"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MessagesSquare, Sparkles, Timer, Clock, Flame, Target, Trophy, ArrowRight, CheckCircle2 } from "lucide-react"

type View = "dashboard" | "chat" | "quiz" | "timer"

export function DashboardView({ onNavigate }: { onNavigate: (v: View) => void }) {
  const { stats, displayName, recentQuizzes } = useStudy()
  const accuracy =
    stats.questionsAnswered > 0 ? Math.round((stats.correctAnswers / stats.questionsAnswered) * 100) : 0

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      {/* Hero */}
      <Card className="relative overflow-hidden border-primary/20 bg-gradient-to-br from-card via-card to-primary/10 p-6 md:p-8">
        <div className="pointer-events-none absolute -right-8 -top-10 size-56 rounded-full bg-primary/15 blur-3xl" />
        <div className="flex flex-col-reverse items-center gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-md text-center md:text-left">
            <Badge className="mb-3 rounded-full bg-primary/15 text-primary hover:bg-primary/15">
              <Sparkles className="mr-1 size-3.5" /> AI Study Companion
            </Badge>
            <h1 className="text-balance text-3xl font-extrabold leading-tight md:text-4xl">
              {displayName ? `Hey ${displayName}, ready to study with Aria?` : "Hey, I'm Aria — let's make studying fun today!"}
            </h1>
            <p className="mt-3 text-pretty text-sm text-muted-foreground md:text-base">
              Ask me anything, generate a quick quiz on any topic, or start a focus session. I&apos;ll be right here
              cheering you on.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2 md:justify-start">
              <Button onClick={() => onNavigate("chat")} className="rounded-2xl">
                <MessagesSquare className="size-4" /> Ask Aria
              </Button>
              <Button variant="secondary" onClick={() => onNavigate("quiz")} className="rounded-2xl">
                <Sparkles className="size-4" /> Make a quiz
              </Button>
            </div>
          </div>
          <AriaMascot className="h-52 w-52 shrink-0 md:h-64 md:w-64" priority />
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard icon={Clock} label="Focus time" value={`${stats.focusMinutes}m`} tint="chart-3" />
        <StatCard icon={Flame} label="Day streak" value={`${stats.streak}`} tint="chart-1" />
        <StatCard icon={Trophy} label="Quizzes" value={`${stats.quizzesTaken}`} tint="chart-2" />
        <StatCard icon={Target} label="Accuracy" value={`${accuracy}%`} tint="chart-4" />
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="mb-3 text-lg font-bold">Jump back in</h2>
        <div className="grid gap-3 md:grid-cols-3">
          <ActionCard
            icon={MessagesSquare}
            title="Ask Aria"
            desc="Get step-by-step help, explanations, and study tips."
            onClick={() => onNavigate("chat")}
          />
          <ActionCard
            icon={Sparkles}
            title="Quiz Lab"
            desc="Turn any topic into a smart multiple-choice quiz."
            onClick={() => onNavigate("quiz")}
          />
          <ActionCard
            icon={Timer}
            title="Focus Session"
            desc="Beat distractions with a cozy Pomodoro timer."
            onClick={() => onNavigate("timer")}
          />
        </div>
      </div>

      {/* Recent quizzes */}
      {recentQuizzes.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-bold">Recent quizzes solved</h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {recentQuizzes.map((q) => (
              <Card key={q.id} className="flex flex-row items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{q.topic}</p>
                    <p className="text-xs capitalize text-muted-foreground">{q.difficulty}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="shrink-0 rounded-full font-bold">
                  {q.score} / {q.total}
                </Badge>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  tint,
}: {
  icon: typeof Clock
  label: string
  value: string
  tint: string
}) {
  return (
    <Card className="gap-0 p-4">
      <span
        className="grid size-9 place-items-center rounded-xl"
        style={{ backgroundColor: `color-mix(in oklab, var(--${tint}) 18%, transparent)`, color: `var(--${tint})` }}
      >
        <Icon className="size-4.5" />
      </span>
      <p className="mt-3 text-2xl font-extrabold leading-none">{value}</p>
      <p className="mt-1 text-xs font-semibold text-muted-foreground">{label}</p>
    </Card>
  )
}

function ActionCard({
  icon: Icon,
  title,
  desc,
  onClick,
}: {
  icon: typeof Clock
  title: string
  desc: string
  onClick: () => void
}) {
  return (
    <button onClick={onClick} className="group text-left">
      <Card className="h-full gap-0 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
        <span className="grid size-11 place-items-center rounded-2xl bg-primary/12 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          <Icon className="size-5" />
        </span>
        <h3 className="mt-3 flex items-center gap-1 text-base font-bold">
          {title}
          <ArrowRight className="size-4 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      </Card>
    </button>
  )
}
