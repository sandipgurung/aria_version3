"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, type UIMessage } from "ai"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Markdown } from "@/components/markdown"
import { AiModelSelector } from "@/components/ai-model-selector"
import { useStudy } from "@/components/study-provider"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import { Send, Square, Sparkles, Trash2 } from "lucide-react"

const SUGGESTIONS = [
  "Explain photosynthesis like I'm 12",
  "Help me memorize the quadratic formula",
  "Quiz me on World War II causes",
  "Break down how recursion works",
]

export function ChatView() {
  const { aiSettings, user } = useStudy()
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
      }),
    [],
  )
  const { messages, setMessages, sendMessage, status, stop, error, regenerate } = useChat({
    transport,
  })
  const [input, setInput] = useState("")
  const [loadingHistory, setLoadingHistory] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const busy = status === "submitted" || status === "streaming"

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase || !user) {
      setMessages([])
      return
    }

    let cancelled = false
    setLoadingHistory(true)

    supabase
      .from("chat_messages")
      .select("id, role, content")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(50)
      .then(({ data }) => {
        if (cancelled) return
        if (data && data.length > 0) {
          const loaded: UIMessage[] = data.map((m) => ({
            id: m.id,
            role: m.role as "user" | "assistant",
            parts: [{ type: "text", text: m.content }],
          }))
          setMessages(loaded)
        }
        setLoadingHistory(false)
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  async function clearHistory() {
    setMessages([])
    const supabase = getSupabaseBrowserClient()
    if (supabase && user) {
      await supabase.from("chat_messages").delete().eq("user_id", user.id)
    }
  }

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, status])

  function submit(text: string) {
    const value = text.trim()
    if (!value || busy) return
    sendMessage({ text: value }, { body: { aiSettings } })
    setInput("")
  }

  return (
    <div className="mx-auto flex h-[calc(100svh-11.5rem)] max-w-3xl flex-col md:h-[calc(100svh-4rem)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="relative size-11 overflow-hidden rounded-full ring-2 ring-primary/40">
            <Image src="/characters/aria-avatar.png" alt="Aria" fill className="object-cover" />
          </span>
          <div className="leading-tight">
            <h1 className="text-xl font-extrabold">Ask Aria</h1>
            <p className="text-xs font-semibold text-muted-foreground">
              {busy ? "Aria is thinking…" : "Your friendly study companion"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 && !busy && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={clearHistory}
              className="size-8 rounded-xl border-border/70 bg-card/80 text-muted-foreground hover:text-destructive"
              title="Clear chat history"
            >
              <Trash2 className="size-4" />
            </Button>
          )}
          <AiModelSelector />
        </div>
      </div>


      <Card className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
        <div ref={scrollRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 md:p-5">
          {loadingHistory ? (
            <div className="flex h-full items-center justify-center text-sm font-semibold text-muted-foreground">
              Loading your conversation with Aria…
            </div>
          ) : messages.length === 0 ? (
            <EmptyState onPick={submit} />
          ) : (
            messages.map((m) => <MessageBubble key={m.id} role={m.role} message={m} />)
          )}
          {status === "submitted" && <TypingBubble />}
          {error && <ErrorBubble message={error.message} onRetry={() => regenerate({ body: { aiSettings } })} />}
        </div>

        <div className="border-t border-border/60 bg-background/40 p-3 backdrop-blur">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submit(input)
            }}
            className="flex items-end gap-2"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing &&
                  e.keyCode !== 229
                ) {
                  e.preventDefault()
                  submit(input)
                }
              }}
              rows={1}
              placeholder="Ask Aria anything about your studies…"
              className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl border border-input bg-card px-4 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {busy ? (
              <Button type="button" variant="secondary" size="icon" onClick={stop} className="size-11 rounded-2xl">
                <Square className="size-4 fill-current" />
              </Button>
            ) : (
              <Button type="submit" size="icon" disabled={!input.trim()} className="size-11 rounded-2xl">
                <Send className="size-4" />
              </Button>
            )}
          </form>
        </div>
      </Card>
    </div>
  )
}

function EmptyState({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 py-6 text-center">
      <span className="relative size-20 overflow-hidden rounded-full ring-4 ring-primary/20">
        <Image src="/characters/aria-avatar.png" alt="Aria" fill className="object-cover" />
      </span>
      <div>
        <p className="font-display text-lg font-extrabold">Konnichiwa! What are we studying?</p>
        <p className="mt-1 text-sm text-muted-foreground">Pick a starter or type your own question.</p>
      </div>
      <div className="grid w-full max-w-md gap-2 sm:grid-cols-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => onPick(s)}
            className="flex items-center gap-2 rounded-2xl border border-border/60 bg-card/60 px-3 py-2.5 text-left text-sm font-medium transition-colors hover:border-primary/40 hover:bg-secondary"
          >
            <Sparkles className="size-4 shrink-0 text-primary" />
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}

function MessageBubble({ role, message }: { role: string; message: { parts: Array<{ type: string }> } }) {
  const isUser = role === "user"
  const text = message.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("")

  return (
    <div className={cn("flex gap-2.5", isUser && "flex-row-reverse")}>
      {!isUser && (
        <span className="relative mt-0.5 size-8 shrink-0 overflow-hidden rounded-full ring-2 ring-primary/30">
          <Image src="/characters/aria-avatar.png" alt="Aria" fill className="object-cover" />
        </span>
      )}
      <div
        className={cn(
          "min-w-0 max-w-[85%] break-words rounded-3xl px-4 py-2.5 text-sm",
          isUser
            ? "rounded-br-lg bg-primary text-primary-foreground"
            : "rounded-bl-lg border border-border/60 bg-card",
        )}
      >
        {isUser ? <p className="whitespace-pre-wrap leading-relaxed">{text}</p> : <Markdown>{text}</Markdown>}
      </div>
    </div>
  )
}

function ErrorBubble({ message, onRetry }: { message: string; onRetry: () => void }) {
  const needsBilling = /credit card|customer_verification|free credits/i.test(message)
  return (
    <div className="flex gap-2.5">
      <span className="relative mt-0.5 size-8 shrink-0 overflow-hidden rounded-full ring-2 ring-destructive/30">
        <Image src="/characters/aria-avatar.png" alt="Aria" fill className="object-cover" />
      </span>
      <div className="max-w-[85%] space-y-2 rounded-3xl rounded-bl-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm">
        <p className="font-semibold text-destructive">Gomen! I couldn&apos;t reach my brain just now.</p>
        {needsBilling ? (
          <p className="leading-relaxed text-muted-foreground">
            The AI Gateway needs a valid credit card on the Vercel account to unlock the free
            credits. Add one in your Vercel dashboard under AI, then try again.
          </p>
        ) : (
          <p className="leading-relaxed text-muted-foreground">{message}</p>
        )}
        <Button size="sm" variant="secondary" onClick={onRetry} className="rounded-full">
          Try again
        </Button>
      </div>
    </div>
  )
}

function TypingBubble() {
  return (
    <div className="flex gap-2.5">
      <span className="relative mt-0.5 size-8 shrink-0 overflow-hidden rounded-full ring-2 ring-primary/30">
        <Image src="/characters/aria-avatar.png" alt="Aria" fill className="object-cover" />
      </span>
      <div className="flex items-center gap-1 rounded-3xl rounded-bl-lg border border-border/60 bg-card px-4 py-3.5">
        <Dot /> <Dot delay="150ms" /> <Dot delay="300ms" />
      </div>
    </div>
  )
}

function Dot({ delay = "0ms" }: { delay?: string }) {
  return (
    <span
      className="size-2 animate-bounce rounded-full bg-muted-foreground/60"
      style={{ animationDelay: delay }}
    />
  )
}
