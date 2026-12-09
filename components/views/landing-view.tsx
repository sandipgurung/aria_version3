"use client"

import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Sparkles,
  Cpu,
  MessagesSquare,
  Timer,
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  Cherry,
  Brain,
  Layers,
  Lock,
} from "lucide-react"

export function LandingView({ onGetStarted }: { onGetStarted: (view: "dashboard" | "chat" | "quiz") => void }) {
  return (
    <div className="mx-auto max-w-5xl space-y-16 py-4 animate-in fade-in duration-500">
      {/* Hero Section */}
      <section className="relative text-center">
        {/* Glow backdrop */}
        <div className="absolute top-1/2 left-1/2 -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-3xl" />

        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-bold text-primary backdrop-blur mb-6 shadow-sm">
          <Sparkles className="size-3.5" />
          <span>Anime AI Study Companion · Gemini & Groq Cloud</span>
        </div>

        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl sm:leading-tight">
          Study Smarter with <span className="text-primary glow-text">Aria</span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg leading-relaxed">
          Your warm, encouraging anime AI study senpai. Get step-by-step explanations, custom AI quizzes, and focus sessions — powered by <strong className="text-foreground">Cloud Gemini</strong> or <strong className="text-foreground">Ultra-Fast Groq Llama</strong>.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Button
            size="lg"
            onClick={() => onGetStarted("chat")}
            className="rounded-2xl gap-2 shadow-lg glow-soft px-7 text-base font-bold"
          >
            Start Studying with Aria <ArrowRight className="size-5" />
          </Button>

          <Button
            size="lg"
            variant="outline"
            onClick={() => onGetStarted("quiz")}
            className="rounded-2xl gap-2 border-border/70 bg-card/80 text-base font-semibold"
          >
            <Sparkles className="size-4 text-primary" /> Try AI Quiz Lab
          </Button>
        </div>

        {/* Hero Preview Card */}
        <div className="mt-12 overflow-hidden rounded-3xl border border-border/70 bg-card/80 p-4 shadow-2xl backdrop-blur-xl md:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-4">
            <div className="flex items-center gap-3">
              <span className="relative size-10 overflow-hidden rounded-full ring-2 ring-primary/40">
                <Image src="/characters/aria-avatar.png" alt="Aria" fill className="object-cover" />
              </span>
              <div className="text-left">
                <p className="font-bold text-sm">Aria Senpai</p>
                <p className="text-xs text-muted-foreground">Always ready to guide you</p>
              </div>
            </div>

            {/* Provider indicator badge */}
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <Cpu className="size-3.5" />
              <span>Groq (llama-3.3-70b) Online</span>
            </div>
          </div>

          <div className="space-y-3 text-left">
            <div className="flex gap-3">
              <span className="relative size-8 shrink-0 overflow-hidden rounded-full ring-2 ring-primary/30">
                <Image src="/characters/aria-avatar.png" alt="Aria" fill className="object-cover" />
              </span>
              <div className="rounded-3xl rounded-bl-lg border border-border/60 bg-secondary/60 p-4 text-sm leading-relaxed">
                <p className="font-semibold text-primary mb-1">Konnichiwa! 👋</p>
                <p>
                  Which subject are we conquering today? I can break down tough concepts like <strong>Recursion</strong>, quiz you on <strong>Calculus</strong>, or help you focus with Pomodoro timers!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dual AI Engine Feature Spotlight */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Dual AI Architecture</h2>
          <p className="mt-2 text-sm text-muted-foreground">Switch seamlessly between two always-online cloud AI engines.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <Card className="relative overflow-hidden p-6 space-y-4 border-primary/30 bg-primary/5">
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-md">
                <Zap className="size-6" />
              </span>
              <div>
                <h3 className="font-bold text-lg">Google Gemini</h3>
                <p className="text-xs text-muted-foreground">Cloud-Powered High Speed</p>
              </div>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-primary shrink-0" />
                <span>Powered by Google&apos;s latest Gemini Flash models</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-primary shrink-0" />
                <span>Deep reasoning for math, physics, & complex subjects</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-primary shrink-0" />
                <span>Zero setup required — ready out of the box</span>
              </li>
            </ul>
          </Card>

          <Card className="relative overflow-hidden p-6 space-y-4 border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/10">
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-2xl bg-emerald-600 text-white shadow-md">
                <Cpu className="size-6" />
              </span>
              <div>
                <h3 className="font-bold text-lg">Groq Cloud</h3>
                <p className="text-xs text-muted-foreground">Ultra-Fast Open Models</p>
              </div>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                <span>Always online in the cloud — no local server needed</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                <span>Supports <code>llama-3.3-70b-versatile</code>, <code>llama-3.1-8b-instant</code></span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                <span>Instant responses via free-tier Groq API</span>
              </li>
            </ul>
          </Card>
        </div>
      </section>

      {/* Core Features Grid */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Everything You Need to Excel</h2>
          <p className="mt-2 text-sm text-muted-foreground">Designed specifically for students who want focused, effective learning.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="p-5 space-y-3">
            <span className="grid size-10 place-items-center rounded-2xl bg-primary/15 text-primary">
              <MessagesSquare className="size-5" />
            </span>
            <h3 className="font-bold text-base">Ask Aria</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Interactive Socratic study assistant that explains concepts using analogies, markdown formulas, and encouraging anime vibes.
            </p>
          </Card>

          <Card className="p-5 space-y-3">
            <span className="grid size-10 place-items-center rounded-2xl bg-primary/15 text-primary">
              <Brain className="size-5" />
            </span>
            <h3 className="font-bold text-base">AI Quiz Lab</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Generate custom multiple-choice quizzes on any topic instantly with detailed answer explanations for every question.
            </p>
          </Card>

          <Card className="p-5 space-y-3">
            <span className="grid size-10 place-items-center rounded-2xl bg-primary/15 text-primary">
              <Timer className="size-5" />
            </span>
            <h3 className="font-bold text-base">Focus Pomodoro</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Built-in timer with custom session lengths, ambient sounds, and streak tracking to keep your study momentum high.
            </p>
          </Card>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-primary/30 bg-primary/10 p-5 text-center backdrop-blur-xl sm:p-8">
        <div className="mx-auto max-w-xl space-y-4">
          <span className="inline-grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-md">
            <Cherry className="size-6" />
          </span>
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Ready to Boost Your Grades?</h2>
          <p className="text-sm text-muted-foreground">
            Experience Aria today. Choose your favorite AI model and make study sessions fun and productive.
          </p>
          <Button
            size="lg"
            onClick={() => onGetStarted("chat")}
            className="rounded-2xl gap-2 shadow-lg glow-soft px-8 text-base font-bold"
          >
            Launch Aria Now <ArrowRight className="size-5" />
          </Button>
        </div>
      </section>
    </div>
  )
}
