import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { createOpenAI } from "@ai-sdk/openai"

export type AIProvider = "gemini" | "ollama"

export interface AISettings {
  provider: AIProvider
  geminiModel: string
  ollamaModel: string
  ollamaUrl: string
}

export const DEFAULT_AI_SETTINGS: AISettings = {
  provider: "gemini",
  geminiModel: "gemini-3.6-flash",
  ollamaModel: "llama3.2:3b",
  ollamaUrl: "https://ana-specifics-toilet-dealing.trycloudflare.com",
}

export function getLanguageModel(settings?: Partial<AISettings>) {
  const provider = settings?.provider || DEFAULT_AI_SETTINGS.provider

  if (provider === "ollama") {
    const rawUrl = settings?.ollamaUrl || DEFAULT_AI_SETTINGS.ollamaUrl
    const cleanUrl = rawUrl.trim().replace(/\/$/, "")
    const baseURL = cleanUrl.endsWith("/v1") ? cleanUrl : `${cleanUrl}/v1`
    const modelName = settings?.ollamaModel || DEFAULT_AI_SETTINGS.ollamaModel

    const ollama = createOpenAI({
      baseURL,
      apiKey: "ollama",
    })

    return ollama.chat(modelName)
  }

  // Gemini provider
  const modelName = settings?.geminiModel || DEFAULT_AI_SETTINGS.geminiModel
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY

  if (!apiKey) {
    throw new Error("Missing Gemini API Key. Please ensure GEMINI_API_KEY is defined in .env.local and restart the server.")
  }

  const google = createGoogleGenerativeAI({
    apiKey: apiKey,
  })

  return google(modelName)
}
