"use client"

import Image from "next/image"
import { useId, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const PLATE_RING_PHRASE = "WHAT WE EAT IS WHAT WE SERVE"

/** Text repeated around the spinning plate ring. */
export function dishPlateRingText(_words?: string[]) {
  const base = PLATE_RING_PHRASE
  let out = base
  while (out.length < 90) out += "  ·  " + base
  return out + "  ·  "
}

type DishPlateStageProps = {
  imageUrl: string | null
  imageAlt: string
  /** Per-dish accent (reserved; placemat uses brand secondary). */
  accent?: string
  ringWords?: string[]
  sizes: string
  priority?: boolean
  className?: string
  /** Slow rotation on the plate photo (hero). */
  plateSpin?: boolean
  /** Slow rotation on the ingredient ring (showcase default). */
  ringSpin?: boolean
  /** When true, spin runs from `lg` up only (hero mobile stays still). */
  spinFromLg?: boolean
  /** Hero (navy page): secondary cream. Light bands use `fill-brand-primary/52` instead. */
  ringTextClassName?: string
  onPlateClick?: () => void
  plateLabel?: string
  children?: ReactNode
}

/** Placemat, spinning ingredient ring, and circular plate — shared by hero and showcase. */
export function DishPlateStage({
  imageUrl,
  imageAlt,
  accent: _accent,
  ringWords = [],
  sizes,
  priority,
  className,
  plateSpin = false,
  ringSpin = true,
  spinFromLg = false,
  ringTextClassName = "fill-brand-secondary",
  onPlateClick,
  plateLabel,
  children,
}: DishPlateStageProps) {
  const ringPathId = useId().replace(/:/g, "")

  const plateSpinClass = plateSpin
    ? spinFromLg
      ? "max-lg:![animation:none] lg:motion-safe:animate-plate-spin"
      : "motion-safe:animate-plate-spin"
    : undefined
  const ringSpinClass = ringSpin
    ? spinFromLg
      ? "max-lg:![animation:none] lg:motion-safe:animate-ring-spin"
      : "motion-safe:animate-ring-spin"
    : undefined

  const plateInner = (
    <div className={cn("plate-frame size-full", plateSpinClass)}>
      <div data-plate-img className="plate relative size-full bg-paper">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={imageAlt}
            fill
            sizes={sizes}
            loading={priority ? "eager" : undefined}
            fetchPriority={priority ? "high" : undefined}
            unoptimized={imageUrl.startsWith("data:")}
            className="object-cover"
            draggable={false}
          />
        ) : (
          <div aria-hidden className="absolute inset-[18%] rounded-full border border-dashed border-ink/20" />
        )}
      </div>
    </div>
  )

  return (
    <div className={cn("relative aspect-square w-full", className)}>
      <div
        aria-hidden
        className="absolute inset-[-11%] translate-x-[4%] translate-y-[3%] rounded-full bg-brand-secondary max-lg:inset-[-6%] max-lg:translate-x-[3%] max-lg:translate-y-[2%]"
      />
      <div aria-hidden className="absolute inset-[-13%] max-lg:inset-[-7%]">
        <svg
          viewBox="0 0 100 100"
          className={cn("size-full", ringSpinClass)}
        >
          <defs>
            <path id={ringPathId} d="M50,50 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
          </defs>
          <text className={cn(ringTextClassName, "text-[2.55px] font-semibold tracking-[0.18em]")}>
            <textPath href={`#${ringPathId}`} textLength={289} lengthAdjust="spacing">
              {dishPlateRingText()}
            </textPath>
          </text>
        </svg>
      </div>

      <div className="absolute inset-0">
        {onPlateClick ? (
          <button
            type="button"
            onClick={onPlateClick}
            aria-label={plateLabel}
            className="block size-full rounded-full text-left"
          >
            {plateInner}
          </button>
        ) : (
          plateInner
        )}
      </div>

      {children}
    </div>
  )
}