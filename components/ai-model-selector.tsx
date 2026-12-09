"use client"

import { useState } from "react"
import { useStudy } from "@/components/study-provider"
import { Button } from "@/components/ui/button"
import { Sparkles, Zap, Settings2, Check, Cloud } from "lucide-react"
import { cn } from "@/lib/utils"

const GROQ_MODEL_PRESETS = [
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
  "meta-llama/llama-4-scout-17b-16e-instruct",
  "qwen/qwen3-32b",
]

export function AiModelSelector({ className }: { className?: string }) {
  const { aiSettings, updateAiSettings } = useStudy()
  const [openSettings, setOpenSettings] = useState(false)
  const [groqModel, setGroqModel] = useState(aiSettings.groqModel)

  const isGroq = aiSettings.provider === "groq"

  const saveSettings = () => {
    updateAiSettings({
      groqModel: groqModel.trim() || "llama-3.3-70b-versatile",
    })
    setOpenSettings(false)
  }

  return (
    <div className={cn("relative flex items-center gap-2", className)}>
      {/* Provider Switch Buttons */}
      <div className="flex items-center rounded-2xl border border-border/70 bg-card/80 p-1 backdrop-blur shadow-sm">
        <button
          type="button"
          onClick={() => updateAiSettings({ provider: "gemini" })}
          className={cn(
            "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all",
            !isGroq
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          )}
        >
          <Sparkles className="size-3.5" />
          <span>Gemini</span>
        </button>

        <button
          type="button"
          onClick={() => updateAiSettings({ provider: "groq" })}
          className={cn(
            "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all",
            isGroq
              ? "bg-emerald-600 text-white shadow-sm dark:bg-emerald-500"
              : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          )}
        >
          <Zap className="size-3.5" />
          <span>Groq</span>
          <span className="hidden text-[10px] opacity-80 sm:inline">({aiSettings.groqModel})</span>
        </button>
      </div>

      {/* Settings Modal Toggle */}
      {isGroq && (
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => {
            setGroqModel(aiSettings.groqModel)
            setOpenSettings(true)
          }}
          className="size-8 rounded-xl border-border/70 bg-card/80 shadow-sm"
          title="Configure Groq model settings"
        >
          <Settings2 className="size-4" />
        </Button>
      )}

      {/* Settings Dialog */}
      {openSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cloud className="size-5 text-emerald-500" />
                <h3 className="font-extrabold text-lg">Groq Cloud Setup</h3>
              </div>
              <button
                onClick={() => setOpenSettings(false)}
                className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Groq runs ultra-fast open-source LLMs in the cloud — always online with no local setup required.
            </p>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-foreground/80">
                  Groq Model Name
                </label>
                <input
                  type="text"
                  value={groqModel}
                  onChange={(e) => setGroqModel(e.target.value)}
                  placeholder="llama-3.3-70b-versatile"
                  className="w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {GROQ_MODEL_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setGroqModel(preset)}
                    className={cn(
                      "rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                      groqModel === preset
                        ? "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "border-border/70 bg-secondary/40 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setOpenSettings(false)} className="rounded-2xl">
                Cancel
              </Button>
              <Button onClick={saveSettings} className="rounded-2xl gap-1.5">
                <Check className="size-4" /> Save Settings
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
