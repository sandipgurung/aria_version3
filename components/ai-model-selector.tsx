"use client"

import { useState } from "react"
import { useStudy } from "@/components/study-provider"
import { Button } from "@/components/ui/button"
import { Sparkles, Cpu, Settings2, Check, ExternalLink, HardDrive } from "lucide-react"
import { cn } from "@/lib/utils"

export function AiModelSelector({ className }: { className?: string }) {
  const { aiSettings, updateAiSettings } = useStudy()
  const [openSettings, setOpenSettings] = useState(false)
  const [ollamaUrl, setOllamaUrl] = useState(aiSettings.ollamaUrl)
  const [ollamaModel, setOllamaModel] = useState(aiSettings.ollamaModel)

  const isOllama = aiSettings.provider === "ollama"

  const saveSettings = () => {
    updateAiSettings({
      ollamaUrl,
      ollamaModel,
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
            !isOllama
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          )}
        >
          <Sparkles className="size-3.5" />
          <span>Gemini</span>
        </button>

        <button
          type="button"
          onClick={() => updateAiSettings({ provider: "ollama" })}
          className={cn(
            "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all",
            isOllama
              ? "bg-emerald-600 text-white shadow-sm dark:bg-emerald-500"
              : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          )}
        >
          <Cpu className="size-3.5" />
          <span>Local Ollama</span>
          <span className="hidden text-[10px] opacity-80 sm:inline">({aiSettings.ollamaModel})</span>
        </button>
      </div>

      {/* Settings Modal Toggle */}
      {isOllama && (
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setOpenSettings(true)}
          className="size-8 rounded-xl border-border/70 bg-card/80 shadow-sm"
          title="Configure Local Ollama settings"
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
                <HardDrive className="size-5 text-emerald-500" />
                <h3 className="font-extrabold text-lg">Local Ollama Setup</h3>
              </div>
              <button
                onClick={() => setOpenSettings(false)}
                className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Connect to your locally hosted LLM via Ollama. Make sure Ollama is installed and running on your machine.
            </p>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-foreground/80">
                  Ollama Base URL
                </label>
                <input
                  type="text"
                  value={ollamaUrl}
                  onChange={(e) => setOllamaUrl(e.target.value)}
                  placeholder="http://localhost:11434"
                  className="w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-foreground/80">
                  Ollama Model Name
                </label>
                <input
                  type="text"
                  value={ollamaModel}
                  onChange={(e) => setOllamaModel(e.target.value)}
                  placeholder="llama3.2:3b"
                  className="w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Examples: <code className="rounded bg-muted px-1 py-0.5">llama3.2:3b</code>, <code className="rounded bg-muted px-1 py-0.5">llama3.2</code>, <code className="rounded bg-muted px-1 py-0.5">mistral</code>, <code className="rounded bg-muted px-1 py-0.5">phi3</code>
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
                <p className="font-semibold">Quick Command to Run Ollama:</p>
                <code className="mt-1 block rounded bg-background/80 px-2 py-1 font-mono text-[11px] text-foreground">
                  ollama run llama3.2:3b
                </code>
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
