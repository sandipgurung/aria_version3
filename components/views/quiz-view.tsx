"use client"

import { useState } from "react"
import { experimental_useObject as useObject } from "@ai-sdk/react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { useStudy } from "@/components/study-provider"
import { AiModelSelector } from "@/components/ai-model-selector"
import { quizSchema, type Quiz } from "@/app/api/quiz/schema"
import { Sparkles, Wand2, RotateCcw, Check, X, Trophy, Loader2 } from "lucide-react"

type Difficulty = "easy" | "medium" | "hard"

export function QuizView() {
  const { aiSettings } = useStudy()
  const [topic, setTopic] = useState("")
  const [count, setCount] = useState(5)
  const [difficulty, setDifficulty] = useState<Difficulty>("medium")
  const [quiz, setQuiz] = useState<Quiz | null>(null)

  const { submit, isLoading, error } = useObject({
    api: "/api/quiz",
    schema: quizSchema,
    onFinish: ({ object }) => {
      if (object) setQuiz(object)
    },
  })

  function generate(e: React.FormEvent) {
    e.preventDefault()
    if (!topic.trim() || isLoading) return
    setQuiz(null)
    submit({ topic: topic.trim(), count, difficulty, aiSettings })
  }

  if (quiz) {
    return <QuizRunner quiz={quiz} topic={topic} difficulty={difficulty} onNew={() => setQuiz(null)} />
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-primary/15 text-primary">
            <Sparkles className="size-5" />
          </span>
          <div className="leading-tight">
            <h1 className="text-xl font-extrabold">Quiz Lab</h1>
            <p className="text-xs font-semibold text-muted-foreground">Aria turns any topic into a smart quiz</p>
          </div>
        </div>

        <AiModelSelector />
      </div>


      <Card className="p-5 md:p-6">
        <form onSubmit={generate} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="topic" className="text-sm font-bold">
              What should we quiz you on?
            </label>
            <input
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Cellular respiration, French Revolution, Big-O notation…"
              className="w-full rounded-2xl border border-input bg-card px-4 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-bold">Difficulty</p>
            <div className="grid grid-cols-3 gap-2">
              {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={cn(
                    "rounded-2xl border px-3 py-2.5 text-sm font-bold capitalize transition-colors",
                    difficulty === d
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border/60 bg-card hover:bg-secondary",
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">Questions</p>
              <span className="rounded-lg bg-secondary px-2 py-0.5 text-sm font-bold text-secondary-foreground">
                {count}
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={10}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <Button type="submit" disabled={!topic.trim() || isLoading} className="w-full rounded-2xl">
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Aria is writing your quiz…
              </>
            ) : (
              <>
                <Wand2 className="size-4" /> Generate quiz
              </>
            )}
          </Button>

          {error && (
            <p className="text-center text-sm font-semibold text-destructive">
              {/credit card|customer_verification|free credits/i.test(error.message)
                ? "AI Gateway needs a valid credit card on the Vercel account to unlock free credits. Add one under AI in your Vercel dashboard, then try again."
                : "Something went wrong. Please try again."}
            </p>
          )}
        </form>
      </Card>

      {isLoading && (
        <div className="mt-4 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-card/60" />
          ))}
        </div>
      )}
    </div>
  )
}

function QuizRunner({
  quiz,
  topic,
  difficulty,
  onNew,
}: {
  quiz: Quiz
  topic: string
  difficulty: Difficulty
  onNew: () => void
}) {
  const { recordQuiz } = useStudy()
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [answers, setAnswers] = useState<boolean[]>([])
  const [done, setDone] = useState(false)
  const [recorded, setRecorded] = useState(false)

  const card = quiz.cards[index]
  const total = quiz.cards.length
  const correct = answers.filter(Boolean).length

  function choose(i: number) {
    if (selected !== null) return
    setSelected(i)
    setAnswers((a) => [...a, i === card.answerIndex])
  }

  function next() {
    if (index + 1 >= total) {
      setDone(true)
      if (!recorded) {
        recordQuiz(correct, total, topic.trim() || quiz.title, difficulty)
        setRecorded(true)
      }
      return
    }
    setIndex((i) => i + 1)
    setSelected(null)
  }

  function restart() {
    setIndex(0)
    setSelected(null)
    setAnswers([])
    setDone(false)
    setRecorded(false)
  }

  if (done) {
    const pct = Math.round((correct / total) * 100)
    const cheer =
      pct >= 80 ? "Amazing work! You really know this." : pct >= 50 ? "Nice progress — keep it up!" : "Great effort! Let's review and try again."
    return (
      <div className="mx-auto max-w-xl">
        <Card className="items-center p-8 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-primary/15 text-primary">
            <Trophy className="size-8" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-extrabold">
            {correct} / {total} correct
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{cheer}</p>
          <Progress value={pct} className="mt-5 w-full" />
          <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row">
            <Button variant="secondary" onClick={restart} className="flex-1 rounded-2xl">
              <RotateCcw className="size-4" /> Retry
            </Button>
            <Button onClick={onNew} className="flex-1 rounded-2xl">
              <Sparkles className="size-4" /> New quiz
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4">
        <div className="mb-2 flex items-center justify-between text-sm font-bold">
          <span className="truncate pr-2">{quiz.title}</span>
          <span className="shrink-0 text-muted-foreground">
            {index + 1} / {total}
          </span>
        </div>
        <Progress value={((index + (selected !== null ? 1 : 0)) / total) * 100} />
      </div>

      <Card className="p-5 md:p-6">
        <h2 className="text-lg font-bold leading-snug">{card.question}</h2>
        <div className="mt-4 space-y-2.5">
          {card.options.map((opt, i) => {
            const isCorrect = i === card.answerIndex
            const isChosen = i === selected
            const reveal = selected !== null
            return (
              <button
                key={i}
                onClick={() => choose(i)}
                disabled={reveal}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-colors",
                  !reveal && "border-border/60 bg-card hover:border-primary/40 hover:bg-secondary",
                  reveal && isCorrect && "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                  reveal && isChosen && !isCorrect && "border-destructive/50 bg-destructive/10 text-destructive",
                  reveal && !isCorrect && !isChosen && "border-border/60 opacity-60",
                )}
              >
                <span>{opt}</span>
                {reveal && isCorrect && <Check className="size-4 shrink-0" />}
                {reveal && isChosen && !isCorrect && <X className="size-4 shrink-0" />}
              </button>
            )
          })}
        </div>

        {selected !== null && (
          <div className="mt-4 rounded-2xl border border-border/60 bg-secondary/50 p-3.5 text-sm">
            <p className="font-bold text-foreground">
              {selected === card.answerIndex ? "Correct! ✨" : "Not quite —"}
            </p>
            <p className="mt-1 text-muted-foreground">{card.explanation}</p>
            <Button onClick={next} className="mt-3 w-full rounded-2xl">
              {index + 1 >= total ? "See results" : "Next question"}
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}
