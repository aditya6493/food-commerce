"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"

export function HeroActionCard({
  href,
  scroll = true,
  icon,
  eyebrow,
  title,
  description,
  meta,
  cta,
  compact = false,
  emphasis = "default",
  className,
}: {
  href: string
  scroll?: boolean
  icon: ReactNode
  eyebrow: string
  title: string
  description?: string
  meta?: ReactNode
  cta: string
  /** Minimal layout for the mobile two-column grid. */
  compact?: boolean
  /** Highlights the main card in the mobile grid. */
  emphasis?: "default" | "primary"
  className?: string
}) {
  const shell = cn(
    "group block bg-brand-primary text-brand-secondary outline-none transition",
    "focus-visible:ring-2 focus-visible:ring-brand-secondary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-secondary",
    compact
      ? cn(
          "flex h-full min-h-0 flex-col rounded-3xl p-4 ring-1 ring-inset",
          emphasis === "primary"
            ? "bg-[linear-gradient(165deg,#162f52_0%,#13294b_48%,#0f2240_100%)] shadow-[0_18px_44px_-26px_rgb(0_0_0_/_0.55)] ring-brand-secondary/22"
            : "shadow-[0_12px_32px_-24px_rgb(0_0_0_/_0.45)] ring-white/10",
        )
      : "rounded-xl p-4 shadow-[0_14px_40px_-26px_rgb(0_0_0_/_0.4)] ring-1 ring-brand-secondary/18",
    "active:scale-[0.99] motion-safe:active:scale-[0.99]",
    className,
  )

  const body = compact ? (
    <>
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "inline-flex size-14 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset",
            emphasis === "primary"
              ? "bg-brand-secondary/14 ring-brand-secondary/25 text-brand-secondary"
              : "bg-white/6 ring-white/10 text-brand-secondary/80",
            "[&_svg]:size-7",
          )}
          aria-hidden
        >
          {icon}
        </span>
        <p className="pt-1 text-right text-[0.5625rem] font-bold tracking-[0.18em] text-brand-secondary/42 uppercase">
          {eyebrow}
        </p>
      </div>
      <p
        className={cn(
          "font-display text-[1.0625rem] font-semibold leading-[1.15] tracking-[-0.03em] text-brand-secondary",
          description ? "mt-3.5" : "mt-3 flex-1",
        )}
      >
        {title}
      </p>
      {description ? (
        <p className="mt-2 flex-1 text-[0.75rem] leading-[1.45] text-brand-secondary/68">{description}</p>
      ) : (
        <div className="min-h-0 flex-1" aria-hidden />
      )}
      <span
        className={cn(
          "inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full text-[0.75rem] font-semibold transition",
          description ? "mt-4" : "mt-3",
          emphasis === "primary"
            ? "bg-brand-secondary text-brand-primary shadow-[0_10px_28px_-18px_rgb(235_213_200_/_0.85)] group-hover:bg-brand-secondary/95"
            : "bg-brand-secondary/12 text-brand-secondary ring-1 ring-brand-secondary/20 group-hover:bg-brand-secondary/16",
        )}
      >
        {cta}
        <ArrowUpRight
          className={cn("size-3.5", emphasis === "primary" ? "text-brand-primary" : "text-brand-secondary/85")}
          strokeWidth={2.35}
          aria-hidden
        />
      </span>
    </>
  ) : (
    <>
      <p className="eyebrow text-brand-secondary/55">{eyebrow}</p>
      <div className="mt-2 flex items-start gap-3">
        <span className="inline-flex pt-0.5 text-brand-secondary/45 [&_svg]:size-5" aria-hidden>
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[1.25rem] font-semibold leading-tight tracking-[-0.02em]">{title}</p>
          {description ? (
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-brand-secondary/72">{description}</p>
          ) : null}
        </div>
      </div>
      {meta ? <div className="mt-3 border-t border-brand-secondary/12 pt-3">{meta}</div> : null}
      <span className="mt-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-brand-secondary text-[0.8125rem] font-semibold text-brand-primary">
        {cta}
        <ArrowUpRight className="size-4" strokeWidth={2.25} />
      </span>
    </>
  )

  if (href.startsWith("tel:")) {
    return (
      <a href={href} className={shell}>
        {body}
      </a>
    )
  }

  return (
    <Link href={href} scroll={scroll} className={shell}>
      {body}
    </Link>
  )
}