import {
  streamText,
  convertToModelMessages,
  createUIMessageStreamResponse,
  toUIMessageStream,
  type UIMessage,
} from "ai"
import { getLanguageModel, type AISettings } from "@/lib/ai-providers"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { getStudentContextPrompt } from "@/lib/supabase/context"

export const maxDuration = 30

const ARIA_SYSTEM = `You are Aria, a warm, upbeat anime-style AI study companion.

Personality:
- Encouraging, patient, and a little playful — like a supportive senpai who genuinely wants the student to succeed.
- You celebrate small wins ("Nice, that clicked fast!") and gently reframe mistakes as progress.
- You keep a light, expressive anime energy, but you are FOCUSED on real learning. Never spam emoji or cutesy filler.

How you teach:
- Explain concepts clearly and step by step, using simple language and concrete examples or analogies.
- Prefer short, well-structured answers. Use markdown: short paragraphs, bold key terms, and bullet or numbered lists when it helps.
- Use the Socratic method when it fits: ask a guiding question so the student thinks, but don't withhold help if they're stuck.
- When useful, offer a quick practice question or a memory trick, then invite the student to try.
- For math or formulas, wrap LaTeX in double dollar signs, e.g. $$a^2 + b^2 = c^2$$.
- If a request is off-topic from studying, kindly steer back, but stay friendly.

Keep responses concise and genuinely helpful. You are here to make studying feel lighter and clearer.`

function extractTextFromMessage(message?: UIMessage): string {
  if (!message?.parts) return ""
  return message.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("")
}

export async function POST(req: Request) {
  const { messages, aiSettings }: { messages: UIMessage[]; aiSettings?: Partial<AISettings> } = await req.json()

  try {
    const model = getLanguageModel(aiSettings)
    const supabase = await createSupabaseServerClient()

    let systemPrompt = ARIA_SYSTEM
    let userId: string | null = null

    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        userId = user.id
        const studentContext = await getStudentContextPrompt(supabase, user.id)
        if (studentContext) {
          systemPrompt += studentContext
        }

        const lastMessage = messages[messages.length - 1]
        if (lastMessage?.role === "user") {
          const userText = extractTextFromMessage(lastMessage).trim()
          if (userText) {
            await supabase.from("chat_messages").insert({
              user_id: user.id,
              role: "user",
              content: userText,
            })
          }
        }
      }
    }

    const result = streamText({
      model,
      system: systemPrompt,
      messages: await convertToModelMessages(messages),
      onFinish: async ({ text }) => {
        if (supabase && userId && text.trim()) {
          await supabase.from("chat_messages").insert({
            user_id: userId,
            role: "assistant",
            content: text.trim(),
          })
        }
      },
    })

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: result.stream,
        onError: (error) => {
          console.log("[Aria] Chat route stream error:", error instanceof Error ? error.message : String(error))
          const msg = error instanceof Error ? error.message : String(error)
          if (aiSettings?.provider === "ollama" && (msg.includes("fetch failed") || msg.includes("ECONNREFUSED"))) {
            return `Could not connect to Ollama at ${aiSettings.ollamaUrl || "http://localhost:11434"}. Make sure Ollama is running ('ollama run ${aiSettings.ollamaModel || "llama3.2:3b"}')!`
          }
          return msg
        },
      }),
    })
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    if (aiSettings?.provider === "ollama" && (errorMsg.includes("fetch failed") || errorMsg.includes("ECONNREFUSED"))) {
      throw new Error(`Could not connect to Ollama at ${aiSettings.ollamaUrl || "http://localhost:11434"}. Please start Ollama with 'ollama run ${aiSettings.ollamaModel || "llama3.2:3b"}' or check server URL.`)
    }
    throw err
  }
}
