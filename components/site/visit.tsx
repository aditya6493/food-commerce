"use client"

import { ArrowUpRight } from "lucide-react"
import type { ReactNode } from "react"
import { useStore } from "@/components/providers/store-provider"
import { DAY_LABELS } from "@/lib/hours"
import { formatPrice } from "@/lib/money"
import { DAY_KEYS } from "@/lib/types"
import { OpenStatus, useOpenStatus } from "./open-status"
import { SITE_PATHS } from "@/lib/site-links"
import { cn } from "@/lib/utils"

function VisitPanel({
  label,
  number,
  className,
  children,
  aside,
}: {
  label: string
  number: string
  className?: string
  children: ReactNode
  aside?: ReactNode
}) {
  return (
    <div
      className={cn(
        "rounded-[1.35rem] bg-brand-primary p-6 font-medium text-brand-secondary shadow-[0_16px_48px_-32px_rgb(19_41_75_/_0.55)] ring-[1.5px] ring-inset ring-brand-secondary/18 sm:p-7",
        "[--ink:var(--brand-secondary)] [--ink-soft:color-mix(in_oklab,var(--brand-secondary)_62%,var(--brand-primary))] [--line:rgb(235_213_200_/_0.2)] [--paper:var(--brand-primary)] [--bone:var(--brand-primary)] [--brand:#f0a89a]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <p className="eyebrow font-bold text-ink/58">{label}</p>
        <div className="flex shrink-0 items-center gap-3">
          {aside}
          <span className="font-mono text-[0.625rem] font-semibold tabular-nums tracking-widest text-ink/38">{number}</span>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </div>
  )
}

export function Visit() {
  const { settings } = useStore()
  const status = useOpenStatus()
  const fmt = (c: number) => formatPrice(c, settings.currency, settings.locale)
  return (
    <section id="visit" className="section-cream section-cream-band scroll-mt-16">
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 md:py-28 lg:px-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="max-w-3xl">
            <p className="eyebrow font-bold text-ink-soft">Visit Ismail</p>
            <h2 className="mt-3 font-display text-[clamp(2.35rem,5.5vw,4rem)] leading-[0.98] tracking-[-0.03em] text-ink">
              Bhavanipuram, Autonagar — dine in, pickup, or delivery.
            </h2>
          </div>
          {settings.orderingEnabled ? (
            <a
              href={SITE_PATHS.menu}
              className="group inline-flex h-14 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-brand-primary px-8 text-sm font-semibold text-brand-secondary shadow-[0_16px_40px_-26px_rgb(19_41_75_/_0.45)] transition hover:bg-brand-primary/92 lg:self-auto"
            >
              Browse menu
              <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          ) : null}
        </div>

        <div className="mt-14 grid gap-4 lg:mt-16 lg:grid-cols-2 lg:gap-5">
          <VisitPanel
            label="Opening hours"
            number="01"
            aside={
              status ? (
                <span
                  className={cn(
                    "text-xs font-bold tracking-wide uppercase",
                    status.status.open ? "text-[#7dcea0]" : "text-brand",
                  )}
                >
                  {status.status.open ? "Open" : "Closed"}
                </span>
              ) : null
            }
          >
            <dl>
              {DAY_KEYS.map((day) => {
                const h = settings.hours[day]
                const isToday = status?.today === day
                return (
                  <div
                    key={day}
                    className={cn(
                      "flex items-center justify-between gap-3 border-b border-ink/14 py-2.5 text-[0.9375rem] last:border-b-0",
                      isToday && "font-semibold text-ink",
                    )}
                  >
                    <dt className="flex items-center gap-2">
                      {DAY_LABELS[day]}
                      {isToday ? (
                        <span className="rounded-full bg-ink px-2 py-0.5 text-[0.625rem] font-bold tracking-wider text-bone uppercase">
                          Today
                        </span>
                      ) : null}
                    </dt>
                    <dd className={cn("tabular", isToday ? "text-ink" : "text-ink/65")}>
                      {h.closed ? "Closed" : `${h.open} – ${h.close}`}
                    </dd>
                  </div>
                )
              })}
            </dl>
            <div className="mt-5 border-t border-ink/18 pt-5">
              <OpenStatus className="font-semibold text-ink/90" />
            </div>
          </VisitPanel>

          <VisitPanel label="Ordering" number="02">
            <ul className="space-y-5 text-[0.9375rem]">
              <li>
                <p className="text-[0.625rem] font-bold tracking-[0.2em] text-ink/55 uppercase">Pickup</p>
                <p className="mt-2 font-display text-xl font-semibold text-ink">Collect at the counter</p>
                <p className="mt-2 font-medium leading-relaxed text-ink/68">
                  {settings.pickupEnabled
                    ? `Ready in about ${settings.prepMinutes} minutes. Pay when you collect — cash or UPI.`
                    : "Not available online at the moment."}
                </p>
              </li>
              <li className="border-t border-ink/18 pt-5">
                <p className="text-[0.625rem] font-bold tracking-[0.2em] text-ink/55 uppercase">Delivery</p>
                <p className="mt-2 font-display text-xl font-semibold text-ink">To your door</p>
                <p className="mt-2 font-medium leading-relaxed text-ink/68">
                  {settings.deliveryEnabled
                    ? `${fmt(settings.deliveryFeeCents)} delivery, ${fmt(settings.deliveryMinimumCents)} minimum. ${settings.deliveryNote}`
                    : "Not available online at the moment."}
                </p>
              </li>
              <li className="border-t border-ink/18 pt-5">
                <p className="text-[0.625rem] font-bold tracking-[0.2em] text-ink/55 uppercase">Need help?</p>
                <p className="mt-2 font-medium leading-relaxed text-ink/68">
                  Allergies or a large group? Call before you order and we&apos;ll walk you through it.
                </p>
              </li>
            </ul>
          </VisitPanel>
        </div>
      </div>
    </section>
  )
}