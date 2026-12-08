"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AriaMascot } from "@/components/aria-mascot"
import { useStudy } from "@/components/study-provider"
import { cn } from "@/lib/utils"
import { Play, Pause, RotateCcw, Coffee, BookOpen } from "lucide-react"

type Mode = "focus" | "break"

const PRESETS = [
  { label: "Classic", focus: 25, brk: 5 },
  { label: "Deep", focus: 50, brk: 10 },
  { label: "Sprint", focus: 15, brk: 3 },
]

export function TimerView() {
  const { addFocusMinutes, completeSession } = useStudy()
  const [presetIdx, setPresetIdx] = useState(0)
  const [mode, setMode] = useState<Mode>("focus")
  const [running, setRunning] = useState(false)

  const preset = PRESETS[presetIdx]
  const totalSeconds = (mode === "focus" ? preset.focus : preset.brk) * 60
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds)

  const chime = useCallback(() => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const ctx = new Ctx()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.frequency.setValueAtTime(880, ctx.currentTime)
      osc.frequency.setValueAtTime(1174, ctx.currentTime + 0.15)
      gain.gain.setValueAtTime(0.001, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
      osc.start()
      osc.stop(ctx.currentTime + 0.5)
    } catch {
      /* ignore */
    }
  }, [])

  const modeRef = useRef(mode)
  modeRef.current = mode

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(id)
          chime()
          if (modeRef.current === "focus") {
            addFocusMinutes(PRESETS[presetIdx].focus)
            completeSession(PRESETS[presetIdx].focus, PRESETS[presetIdx].label)
            setMode("break")
            return PRESETS[presetIdx].brk * 60
          } else {
            setMode("focus")
            return PRESETS[presetIdx].focus * 60
          }
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [running, presetIdx, addFocusMinutes, completeSession, chime])

  function switchPreset(i: number) {
    setPresetIdx(i)
    setRunning(false)
    setMode("focus")
    setSecondsLeft(PRESETS[i].focus * 60)
  }

  function switchMode(m: Mode) {
    setMode(m)
    setRunning(false)
    setSecondsLeft((m === "focus" ? preset.focus : preset.brk) * 60)
  }

  function reset() {
    setRunning(false)
    setSecondsLeft(totalSeconds)
  }

  const mins = Math.floor(secondsLeft / 60)
  const secs = secondsLeft % 60
  const progress = 1 - secondsLeft / totalSeconds
  const R = 130
  const C = 2 * Math.PI * R

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-primary/15 text-primary">
          <BookOpen className="size-5" />
        </span>
        <div className="leading-tight">
          <h1 className="text-xl font-extrabold">Focus Session</h1>
          <p className="text-xs font-semibold text-muted-foreground">Study with Aria, one Pomodoro at a time</p>
        </div>
      </div>

      <Card className="items-center overflow-hidden p-6 md:p-8">
        {/* mode switch */}
        <div className="flex gap-2 rounded-2xl bg-secondary/60 p-1">
          <ModeTab active={mode === "focus"} onClick={() => switchMode("focus")} icon={BookOpen} label="Focus" />
          <ModeTab active={mode === "break"} onClick={() => switchMode("break")} icon={Coffee} label="Break" />
        </div>

        {/* ring */}
        <div className="relative mt-6 grid place-items-center">
          <svg viewBox="0 0 300 300" className="h-56 w-56 -rotate-90 sm:h-[300px] sm:w-[300px]">
            <circle cx={150} cy={150} r={R} fill="none" stroke="var(--secondary)" strokeWidth={16} />
            <circle
              cx={150}
              cy={150}
              r={R}
              fill="none"
              stroke={mode === "focus" ? "var(--primary)" : "var(--chart-3)"}
              strokeWidth={16}
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - progress)}
              className="transition-[stroke-dashoffset] duration-1000 ease-linear"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="font-display text-4xl font-extrabold tabular-nums tracking-tight sm:text-6xl">
              {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
            </span>
            <span className="mt-1 text-sm font-bold text-muted-foreground">
              {mode === "focus" ? "Time to focus" : "Take a breather"}
            </span>
          </div>
          <div className="pointer-events-none absolute -right-2 bottom-0 hidden sm:block">
            <AriaMascot className="h-28 w-28" float={running} glow={false} />
          </div>
        </div>

        {/* controls */}
        <div className="mt-6 flex items-center gap-3">
          <Button variant="secondary" size="icon" onClick={reset} className="size-12 rounded-2xl" aria-label="Reset">
            <RotateCcw className="size-5" />
          </Button>
          <Button onClick={() => setRunning((r) => !r)} className="h-12 rounded-2xl px-8 text-base">
            {running ? <Pause className="size-5" /> : <Play className="size-5" />}
            {running ? "Pause" : "Start"}
          </Button>
        </div>

        {/* presets */}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {PRESETS.map((p, i) => (
            <button
              key={p.label}
              onClick={() => switchPreset(i)}
              className={cn(
                "rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors",
                presetIdx === i
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/60 text-muted-foreground hover:bg-secondary",
              )}
            >
              {p.label} · {p.focus}/{p.brk}
            </button>
          ))}
        </div>
      </Card>
    </div>
  )
}

function ModeTab({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon: typeof BookOpen
  label: string
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-colors",
        active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
      )}
    >
      <Icon className="size-4" />
      {label}
    </button>
  )
}
