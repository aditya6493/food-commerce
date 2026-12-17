import type { CSSProperties } from "react"
import Image from "next/image"
import {
  HERO_CUSTOMER_PORTRAIT_COUNT,
  heroCustomerPortraitSrc,
} from "@/lib/hero-customer-portraits"
import {
  buildHeroCustomerTileGrid,
  columnIndicesFromGrid,
  HERO_CUSTOMER_TILE_ROWS,
} from "@/lib/hero-customer-tile-grid"
import { cn } from "@/lib/utils"

const CUSTOMER_PORTRAITS = Array.from({ length: HERO_CUSTOMER_PORTRAIT_COUNT }, (_, i) => heroCustomerPortraitSrc(i))

const TILE_GRID = buildHeroCustomerTileGrid(5, HERO_CUSTOMER_TILE_ROWS)

const COLUMNS: { indices: number[]; direction: "up" | "down"; duration: number; offset?: string }[] = [
  { indices: columnIndicesFromGrid(TILE_GRID, 0), direction: "up", duration: 78, offset: "-10%" },
  { indices: columnIndicesFromGrid(TILE_GRID, 1), direction: "down", duration: 92 },
  { indices: columnIndicesFromGrid(TILE_GRID, 2), direction: "up", duration: 84, offset: "4%" },
  { indices: columnIndicesFromGrid(TILE_GRID, 3), direction: "down", duration: 72, offset: "-6%" },
  { indices: columnIndicesFromGrid(TILE_GRID, 4), direction: "up", duration: 88, offset: "8%" },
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
          <CustomerTile key={i} src={CUSTOMER_PORTRAITS[idx]!} index={i} />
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
      <div className="absolute inset-0 bg-brand-primary/90" />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-brand-primary/82 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-brand-primary/95 to-transparent" />
    </div>
  )
}

export function HeroMobileWordmark({ title }: { title: string }) {
  return (
    <div className="flex w-full flex-col items-center gap-3 sm:gap-3.5">
      <span className="sr-only">{title}</span>
      <div
        className="motion-safe:animate-[hero-mobile-logo-float_5.5s_ease-in-out_infinite] motion-reduce:animate-none"
        style={{ animationDelay: "0.2s" } as CSSProperties}
      >
        <Image
          src="/images/hero/mobile-hero-wordmark.svg"
          alt=""
          width={843}
          height={811}
          priority
          unoptimized
          className={cn(
            "mx-auto h-auto w-full max-w-[min(100%,5.125rem)] will-change-transform",
            "motion-safe:animate-[hero-mobile-logo-rise_0.95s_ease-out_both,hero-mobile-logo-gleam_4.5s_ease-in-out_1.1s_infinite]",
            "motion-reduce:animate-none motion-reduce:drop-shadow-[0_8px_32px_rgb(0_0_0_/_0.45)]",
          )}
        />
      </div>
      <div
        className="motion-safe:animate-[hero-mobile-logo-float_6.75s_ease-in-out_infinite] motion-reduce:animate-none"
        style={{ animationDelay: "-2.25s" } as CSSProperties}
      >
        <Image
          src="/images/hero/mobile-hero-brand-logo.svg"
          alt=""
          width={2642}
          height={4068}
          priority
          unoptimized
          className={cn(
            "mx-auto h-auto w-full max-w-[min(100%,14.25rem)] drop-shadow-[0_8px_32px_rgb(0_0_0_/_0.35)] will-change-transform",
            "motion-safe:animate-[hero-mobile-logo-rise_1.1s_ease-out_0.22s_both]",
            "motion-reduce:animate-none",
          )}
        />
      </div>
    </div>
  )
}