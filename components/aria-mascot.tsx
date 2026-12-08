import Image from "next/image"
import { cn } from "@/lib/utils"

export function AriaMascot({
  className,
  float = true,
  glow = true,
  priority = false,
}: {
  className?: string
  float?: boolean
  glow?: boolean
  priority?: boolean
}) {
  return (
    <div className={cn("relative", className)}>
      {glow && (
        <div
          aria-hidden
          className="absolute inset-0 -z-10 rounded-full bg-primary/25 blur-2xl"
        />
      )}
      <div className={cn(float && "animate-float")}>
        <Image
          src="/characters/aria-full.png"
          alt="Aria, your anime AI study companion"
          width={520}
          height={520}
          priority={priority}
          className="h-full w-full object-contain drop-shadow-xl"
        />
      </div>
    </div>
  )
}
