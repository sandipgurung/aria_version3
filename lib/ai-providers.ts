import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { createOpenAI } from "@ai-sdk/openai"
import type { LanguageModel } from "ai"

export type AIProvider = "gemini" | "groq"

export interface AISettings {
  provider: AIProvider
  geminiModel: string
  groqModel: string
}

export const DEFAULT_AI_SETTINGS: AISettings = {
  provider: "gemini",
  geminiModel: "gemini-3.5-flash-lite",
  groqModel: "llama-3.3-70b-versatile",
}

export function getLanguageModel(settings?: Partial<AISettings>): LanguageModel {
  const provider = settings?.provider || DEFAULT_AI_SETTINGS.provider

  if (provider === "groq") {
    const modelName = settings?.groqModel || DEFAULT_AI_SETTINGS.groqModel
    const apiKey = process.env.GROQ_API_KEY

    if (!apiKey) {
      throw new Error(
        "Missing Groq API Key. Please ensure GROQ_API_KEY is defined in your environment variables."
      )
    }

    const groq = createOpenAI({
      baseURL: "https://api.groq.com/openai/v1",
      apiKey,
    })

    return groq.chat(modelName) as unknown as LanguageModel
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

  return google(modelName) as unknown as LanguageModel
}
