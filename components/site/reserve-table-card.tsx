"use client"

import Link from "next/link"
import { ArrowUpRight, CalendarCheck, MapPin } from "lucide-react"
import { SITE_PATHS } from "@/lib/site-links"
import { cn } from "@/lib/utils"

export function ReserveTableCard({
  className,
  href = SITE_PATHS.reserve,
  locationHint,
}: {
  className?: string
  href?: string
  locationHint?: string
}) {
  return (
    <Link
      href={href}
      scroll={false}
      className={cn(
        "group block rounded-lg bg-brand-primary p-4 text-left text-brand-secondary shadow-[0_20px_48px_-20px_rgb(0_0_0_/_0.45)] ring-2 ring-brand-secondary/22 transition hover:scale-[1.02] hover:shadow-[0_24px_56px_-18px_rgb(0_0_0_/_0.5)] hover:ring-brand-secondary/38 active:scale-[0.99]",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className="grid size-11 shrink-0 place-items-center rounded-md bg-brand-secondary/14 ring-1 ring-brand-secondary/28 transition group-hover:bg-brand-secondary/20"
          aria-hidden
        >
          <CalendarCheck className="size-5 text-brand-secondary" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="eyebrow text-brand-secondary/62">Dine with us</p>
          <p className="mt-1 font-display text-[1.35rem] leading-[1.12] font-semibold tracking-[-0.02em] text-brand-secondary">
            Reserve a table
          </p>
        </div>
      </div>

      <p className="mt-3 text-[0.8125rem] leading-snug font-medium text-brand-secondary/80">
        {locationHint ?? "Pick a location, date, and time. We'll confirm by phone."}
      </p>

      <p className="mt-2.5 flex items-center gap-2 text-[0.6875rem] font-bold tracking-[0.12em] text-brand-secondary/70 uppercase">
        <MapPin className="size-3.5 shrink-0 text-brand-secondary/85" strokeWidth={2.25} aria-hidden />
        <span>Bhavanipuram & Autonagar</span>
      </p>

      <span className="mt-3.5 flex h-10 w-full items-center justify-center gap-1.5 rounded-sm bg-brand-secondary text-[0.8125rem] font-semibold text-brand-primary transition group-hover:bg-brand-secondary/95">
        Book now
        <ArrowUpRight className="size-4" strokeWidth={2.25} />
      </span>
    </Link>
  )
}