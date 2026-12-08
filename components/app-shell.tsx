"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { StudyProvider, useStudy } from "@/components/study-provider"
import { AuthModal } from "@/components/auth-modal"
import { LandingView } from "@/components/views/landing-view"
import { DashboardView } from "@/components/views/dashboard-view"
import { ChatView } from "@/components/views/chat-view"
import { QuizView } from "@/components/views/quiz-view"
import { TimerView } from "@/components/views/timer-view"
import {
  Compass,
  LayoutDashboard,
  MessagesSquare,
  Sparkles,
  Timer,
  Moon,
  Sun,
  Cherry,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  LogIn,
  LogOut,
  UserCheck,
} from "lucide-react"

type View = "landing" | "dashboard" | "chat" | "quiz" | "timer"

const NAV: { id: View; label: string; icon: typeof LayoutDashboard; hint: string }[] = [
  { id: "landing", label: "Overview", icon: Compass, hint: "Welcome & Features" },
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, hint: "Your study home" },
  { id: "chat", label: "Ask Aria", icon: MessagesSquare, hint: "AI study companion" },
  { id: "quiz", label: "Quiz Lab", icon: Sparkles, hint: "AI-made quizzes" },
  { id: "timer", label: "Focus", icon: Timer, hint: "Pomodoro sessions" },
]

export function AppShell() {
  const [view, setView] = useState<View>("landing")
  const [dark, setDark] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)

  useEffect(() => {
    const prefers = window.matchMedia("(prefers-color-scheme: dark)").matches
    setDark(prefers)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle("dark", dark)
    root.classList.toggle("light", !dark)
  }, [dark])

  return (
    <StudyProvider>
      <div className="study-bg min-h-svh text-foreground">
        <div className="flex min-h-svh w-full">
          {/* Desktop Animated Sidebar */}
          <aside
            className={cn(
              "sticky top-0 hidden h-svh shrink-0 flex-col border-r border-border/60 bg-sidebar/70 px-3 py-6 backdrop-blur-xl transition-all duration-300 ease-in-out md:flex",
              collapsed ? "w-20" : "w-64"
            )}
          >
            <div className="flex items-center justify-between px-1">
              <button
                onClick={() => setView("landing")}
                className="flex items-center gap-2 overflow-hidden text-left"
              >
                <Brand collapsed={collapsed} />
              </button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCollapsed((c) => !c)}
                className="size-8 rounded-xl text-muted-foreground hover:text-foreground"
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
              </Button>
            </div>

            <nav className="mt-8 flex flex-col gap-1.5">
              {NAV.map((item) => (
                <NavButton
                  key={item.id}
                  active={view === item.id}
                  onClick={() => setView(item.id)}
                  item={item}
                  collapsed={collapsed}
                />
              ))}
            </nav>

            <div className="mt-auto space-y-3">
              <MiniAria collapsed={collapsed} />
              <AccountButton collapsed={collapsed} onOpenAuth={() => setAuthOpen(true)} />
              <ThemeToggle dark={dark} onToggle={() => setDark((d) => !d)} collapsed={collapsed} />
            </div>
          </aside>

          {/* Mobile Pop-up Drawer (Backdrop Overlay) */}
          {mobileOpen && (
            <div
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-in fade-in md:hidden"
              onClick={() => setMobileOpen(false)}
            >
              <aside
                className="absolute inset-y-0 left-0 w-72 border-r border-border/60 bg-sidebar p-5 shadow-2xl animate-in slide-in-from-left duration-300 flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-border/60 pb-4">
                  <Brand />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setMobileOpen(false)}
                    className="size-8 rounded-full"
                  >
                    <X className="size-5" />
                  </Button>
                </div>

                <nav className="mt-6 flex flex-col gap-2 flex-1">
                  {NAV.map((item) => (
                    <NavButton
                      key={item.id}
                      active={view === item.id}
                      onClick={() => {
                        setView(item.id)
                        setMobileOpen(false)
                      }}
                      item={item}
                    />
                  ))}
                </nav>

                <div className="mt-auto space-y-3 pt-4 border-t border-border/60">
                  <MiniAria />
                  <AccountButton
                    onOpenAuth={() => {
                      setMobileOpen(false)
                      setAuthOpen(true)
                    }}
                  />
                  <ThemeToggle dark={dark} onToggle={() => setDark((d) => !d)} />
                </div>
              </aside>
            </div>
          )}

          {/* Main Content Area */}
          <div className="flex min-h-svh min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border/60 bg-background/70 px-4 py-3 backdrop-blur-xl md:hidden">
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setMobileOpen(true)}
                  className="size-9 rounded-xl border-border/60 bg-card/60"
                  aria-label="Open sidebar menu"
                >
                  <Menu className="size-5" />
                </Button>
                <button onClick={() => setView("landing")} className="text-left">
                  <Brand />
                </button>
              </div>

              <ThemeToggle dark={dark} onToggle={() => setDark((d) => !d)} compact />
            </header>

            <main className="flex-1 px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-8">
              {view === "landing" && <LandingView onGetStarted={(v) => setView(v)} />}
              {view === "dashboard" && <DashboardView onNavigate={setView} />}
              {view === "chat" && <ChatView />}
              {view === "quiz" && <QuizView />}
              {view === "timer" && <TimerView />}
            </main>
          </div>
        </div>

        {/* Mobile bottom nav */}
        <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-border/60 bg-sidebar/85 px-1 py-2 backdrop-blur-xl md:hidden">
          {NAV.map((item) => {
            const Icon = item.icon
            const active = view === item.id
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={cn(
                  "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-semibold transition-colors sm:text-xs",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Icon className={cn("size-5", active && "drop-shadow")} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      </div>
    </StudyProvider>
  )
}

function Brand({ collapsed }: { collapsed?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-md glow-soft">
        <Cherry className="size-5" />
      </span>
      {!collapsed && (
        <div className="leading-tight animate-in fade-in duration-200">
          <p className="font-display text-lg font-extrabold tracking-tight">Aria</p>
          <p className="-mt-0.5 text-[11px] font-semibold text-muted-foreground">Study Companion</p>
        </div>
      )}
    </div>
  )
}

function NavButton({
  active,
  onClick,
  item,
  collapsed,
}: {
  active: boolean
  onClick: () => void
  item: { label: string; icon: typeof LayoutDashboard; hint: string }
  collapsed?: boolean
}) {
  const Icon = item.icon
  return (
    <button
      onClick={onClick}
      title={collapsed ? `${item.label} — ${item.hint}` : undefined}
      className={cn(
        "group flex items-center rounded-2xl transition-all duration-200",
        collapsed ? "justify-center p-2.5" : "gap-3 px-3 py-2.5 text-left",
        active
          ? "bg-primary text-primary-foreground shadow-md glow-soft"
          : "text-foreground/80 hover:bg-secondary hover:text-foreground"
      )}
    >
      <Icon className="size-5 shrink-0" />
      {!collapsed && (
        <span className="flex flex-col leading-tight animate-in fade-in duration-200">
          <span className="text-sm font-bold">{item.label}</span>
          <span className={cn("text-[11px] font-medium", active ? "text-primary-foreground/80" : "text-muted-foreground")}>
            {item.hint}
          </span>
        </span>
      )}
    </button>
  )
}

function MiniAria({ collapsed }: { collapsed?: boolean }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border/60 bg-card/70 transition-all duration-300",
        collapsed ? "p-2 text-center flex justify-center" : "p-3"
      )}
    >
      <div className="flex items-center gap-3">
        <span className="relative size-10 shrink-0 overflow-hidden rounded-full ring-2 ring-primary/40">
          <Image src="/characters/aria-avatar.png" alt="Aria" fill className="object-cover" />
        </span>
        {!collapsed && (
          <div className="leading-tight animate-in fade-in duration-200">
            <p className="text-xs font-bold">Aria is online</p>
            <p className="text-[10px] text-muted-foreground">Ready to help</p>
          </div>
        )}
      </div>
    </div>
  )
}

function AccountButton({
  collapsed,
  onOpenAuth,
}: {
  collapsed?: boolean
  onOpenAuth: () => void
}) {
  const { user, displayName, signOut } = useStudy()

  if (user) {
    return (
      <div
        className={cn(
          "flex items-center justify-between gap-2 rounded-2xl border border-border/60 bg-card/70",
          collapsed ? "justify-center p-2" : "px-3 py-2"
        )}
      >
        {!collapsed && (
          <div className="flex min-w-0 items-center gap-2">
            <UserCheck className="size-4 shrink-0 text-emerald-500" />
            <span className="truncate text-xs font-bold">{displayName || user.email}</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={signOut}
          className="size-7 shrink-0 rounded-xl text-muted-foreground hover:text-destructive"
          title="Sign out"
        >
          <LogOut className="size-3.5" />
        </Button>
      </div>
    )
  }

  return (
    <Button
      variant="outline"
      size={collapsed ? "icon" : "default"}
      onClick={onOpenAuth}
      className={cn(
        "rounded-2xl border-primary/40 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground",
        !collapsed && "w-full justify-start gap-2"
      )}
      title={collapsed ? "Sign in to sync progress" : undefined}
    >
      <LogIn className="size-4 shrink-0" />
      {!collapsed && <span className="font-semibold">Sign in to sync</span>}
    </Button>
  )
}

function ThemeToggle({
  dark,
  onToggle,
  compact,
  collapsed,
}: {
  dark: boolean
  onToggle: () => void
  compact?: boolean
  collapsed?: boolean
}) {
  return (
    <Button
      variant="outline"
      size={compact || collapsed ? "icon" : "default"}
      onClick={onToggle}
      className={cn(
        "rounded-2xl border-border/60 bg-card/60 transition-all duration-200",
        !compact && !collapsed && "w-full justify-start gap-2"
      )}
      aria-label="Toggle theme"
      title={collapsed ? (dark ? "Light mode" : "Dark mode") : undefined}
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      {!compact && !collapsed && <span className="font-semibold">{dark ? "Light mode" : "Dark mode"}</span>}
    </Button>
  )
}

