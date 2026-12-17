import type { CSSProperties } from "react"
import Image from "next/image"
import {
  HERO_CUSTOMER_PORTRAIT_COUNT,
  heroCustomerPortraitSrc,
} from "@/lib/hero-customer-portraits"
import { cn } from "@/lib/utils"

const CUSTOMER_PORTRAIT_COUNT = HERO_CUSTOMER_PORTRAIT_COUNT
const CUSTOMER_PORTRAITS = Array.from({ length: CUSTOMER_PORTRAIT_COUNT }, (_, i) => heroCustomerPortraitSrc(i))

const TILES_PER_COLUMN_LOOP = 16

function columnIndices(seed: number, step: number) {
  const loop = Array.from({ length: TILES_PER_COLUMN_LOOP }, (_, i) => (seed + i * step) % CUSTOMER_PORTRAIT_COUNT)
  return [...loop, ...loop]
}

const COLUMNS: { indices: number[]; direction: "up" | "down"; duration: number; offset?: string }[] = [
  { indices: columnIndices(0, 5), direction: "up", duration: 78, offset: "-10%" },
  { indices: columnIndices(1, 5), direction: "down", duration: 92 },
  { indices: columnIndices(2, 5), direction: "up", duration: 84, offset: "4%" },
  { indices: columnIndices(3, 5), direction: "down", duration: 72, offset: "-6%" },
  { indices: columnIndices(4, 5), direction: "up", duration: 88, offset: "8%" },
]

function CustomerTile({ src, index }: { src: string; index: number }) {
  return (
    <div className="relative aspect-[4/5] w-full max-w-[5.75rem] shrink-0 overflow-hidden rounded-lg bg-black/20 shadow-[0_8px_24px_-16px_rgb(0_0_0_/_0.55)] ring-1 ring-white/10 sm:max-w-[6.25rem]">
      <Image
        src={src}
        alt=""
        fill
        sizes="22vw"
        unoptimized
        className="object-cover"
        priority={index < 6}
      />
    </div>
  )
}

function CustomerColumn({
  indices,
  direction,
  duration,
  offset,
}: {
  indices: number[]
  direction: "up" | "down"
  duration: number
  offset?: string
}) {
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden" style={offset ? { marginTop: offset } : undefined}>
      <div
        className={cn(
          "flex transform-gpu flex-col items-center gap-1.5 will-change-transform backface-hidden motion-reduce:animate-none sm:gap-2",
          direction === "up"
            ? "motion-safe:animate-[hero-customer-scroll-up_var(--hero-col-duration)_linear_infinite]"
            : "motion-safe:animate-[hero-customer-scroll-down_var(--hero-col-duration)_linear_infinite]",
        )}
        style={{ "--hero-col-duration": `${duration}s` } as CSSProperties}
      >
        {indices.map((idx, i) => (
          <CustomerTile key={`${idx}-${i}`} src={CUSTOMER_PORTRAITS[idx]!} index={i} />
        ))}
      </div>
    </div>
  )
}

export function HeroMobileCustomerBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 flex scale-[1.18] justify-center gap-1.5 px-1 pt-4 pb-0 opacity-90 sm:gap-2 sm:px-2">
        {COLUMNS.map((col, i) => (
          <CustomerColumn key={i} indices={col.indices} direction={col.direction} duration={col.duration} offset={col.offset} />
        ))}
      </div>
      <div className="absolute inset-0 bg-brand-primary/80" />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-brand-primary/72 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-brand-primary/88 to-transparent" />
    </div>
  )
}

export function HeroMobileWordmark({ title }: { title: string }) {
  return (
    <div className="flex w-full flex-col items-center gap-3 sm:gap-3.5">
      <span className="sr-only">{title}</span>
      <Image
        src="/images/hero/mobile-hero-wordmark.svg"
        alt=""
        width={843}
        height={811}
        priority
        unoptimized
        className="mx-auto h-auto w-full max-w-[min(100%,5.125rem)] drop-shadow-[0_8px_32px_rgb(0_0_0_/_0.45)]"
      />
      <Image
        src="/images/hero/mobile-hero-brand-logo.svg"
        alt=""
        width={2642}
        height={4068}
        priority
        unoptimized
        className="mx-auto h-auto w-full max-w-[min(100%,14.25rem)] drop-shadow-[0_8px_32px_rgb(0_0_0_/_0.35)]"
      />
    </div>
  )
}