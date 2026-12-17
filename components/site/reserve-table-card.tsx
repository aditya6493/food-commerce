"use client"

import { CalendarCheck, MapPin } from "lucide-react"
import { HeroActionCard } from "@/components/site/hero-action-card"
import { SITE_PATHS } from "@/lib/site-links"
import { cn } from "@/lib/utils"

export function ReserveTableCard({
  className,
  href = SITE_PATHS.reserve,
  locationHint,
  compact = false,
}: {
  className?: string
  href?: string
  locationHint?: string
  compact?: boolean
}) {
  return (
    <HeroActionCard
      href={href}
      scroll={false}
      compact={compact}
      className={cn(className)}
      eyebrow="Dine with us"
      title="Reserve a table"
      description={
        compact
          ? "Book lunch or dinner at Bhavanipuram or Autonagar — we'll confirm by phone."
          : (locationHint ?? "Pick a location, date, and time. We'll confirm by phone.")
      }
      cta="Book now"
      icon={<CalendarCheck strokeWidth={2} />}
      meta={
        compact ? undefined : (
          <p className="flex items-center gap-2 text-[0.6875rem] font-medium text-brand-secondary/65">
            <MapPin className="size-3.5 shrink-0" strokeWidth={2.25} aria-hidden />
            <span>Bhavanipuram & Autonagar</span>
          </p>
        )
      }
    />
  )
}