import { cn } from "@/lib/utils"
import type { MenuStream } from "@/lib/menu-stream"

/** Veg / egg / non-veg markers familiar from Indian restaurant menus. */
export function MenuStreamIcon({
  stream,
  className,
}: {
  stream: MenuStream
  className?: string
}) {
  const box = cn("size-3.5 shrink-0", className)

  if (stream === "veg") {
    return (
      <svg viewBox="0 0 16 16" className={box} aria-hidden>
        <rect x="1.25" y="1.25" width="13.5" height="13.5" fill="none" stroke="#1a7f37" strokeWidth="1.75" />
        <circle cx="8" cy="8" r="3.35" fill="#1a7f37" />
      </svg>
    )
  }

  if (stream === "egg") {
    return (
      <svg viewBox="0 0 16 16" className={box} aria-hidden>
        <rect x="1.25" y="1.25" width="13.5" height="13.5" fill="none" stroke="#c26b16" strokeWidth="1.75" />
        <ellipse cx="8" cy="8.25" rx="2.75" ry="3.65" fill="#c26b16" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 16 16" className={box} aria-hidden>
      <rect x="1.25" y="1.25" width="13.5" height="13.5" fill="none" stroke="#9b2c2c" strokeWidth="1.75" />
      <path d="M8 4.15 L11.85 11.25 H4.15 Z" fill="#9b2c2c" />
    </svg>
  )
}