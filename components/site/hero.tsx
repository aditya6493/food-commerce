"use client"

import Image from "next/image"
import { ArrowDown, ArrowUpRight } from "lucide-react"
import { useStore } from "@/components/providers/store-provider"
import { useDishDialog } from "@/components/providers/dish-dialog-provider"
import { DIETARY_LABELS } from "@/lib/labels"
import { formatPrice } from "@/lib/money"
import type { Dish, Settings } from "@/lib/types"
import { DishPlateStage } from "./dish-plate-stage"
import { DishImage } from "./dish-image"
import { OpenStatus } from "./open-status"
import { cn } from "@/lib/utils"

const HERO_EYEBROW_LINE1 = "Serving lakhs of happy customers"
const HERO_EYEBROW_LINE2 = "since 21 years."
const HERO_EYEBROW = `${HERO_EYEBROW_LINE1} ${HERO_EYEBROW_LINE2}`

const HERO_TITLE_ART = {
  desktop: "/images/ismail-dum-hai-dumdaar.svg",
  mobile: "/images/ismail-dum-hai-dumdaar-mobile.svg",
} as const

function HeroTitleArt({ variant, title }: { variant: keyof typeof HERO_TITLE_ART; title: string }) {
  return (
    <>
      <span className="sr-only">{title}</span>
      <Image
        src={HERO_TITLE_ART[variant]}
        alt=""
        width={7677}
        height={5214}
        priority
        unoptimized
        className={cn(
          "h-auto w-full",
          variant === "desktop" ? "max-w-[min(100%,34rem)]" : "mx-auto max-w-[min(100%,21.5rem)]",
        )}
      />
    </>
  )
}

function ChefPickCard({
  lead,
  leadCategory,
  leadBlurb,
  fmt,
  settings,
  className,
  onClick,
  compact,
}: {
  lead: Dish
  leadCategory: { name: string } | null | undefined
  leadBlurb: string
  fmt: (c: number) => string
  settings: Settings
  className?: string
  onClick: () => void
  compact?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-2xl bg-brand-primary px-4 py-3.5 text-left text-brand-secondary shadow-[0_16px_40px_-24px_rgb(0_0_0_/_0.35)] ring-1 ring-brand-secondary/18 transition hover:ring-brand-secondary/30",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <p className="eyebrow text-brand-secondary/58">Chef&apos;s pick</p>
        {leadCategory ? (
          <>
            <span aria-hidden className="text-brand-secondary/38">
              ·
            </span>
            <p className="text-[0.625rem] font-bold tracking-[0.14em] text-brand-secondary/58 uppercase">
              {leadCategory.name}
            </p>
          </>
        ) : null}
      </div>
      <p className="mt-1.5 font-display text-lg font-semibold leading-tight text-brand-secondary">{lead.name}</p>
      {leadBlurb && !compact ? (
        <p className="mt-1.5 line-clamp-2 text-[0.8125rem] leading-snug font-medium text-brand-secondary/75">
          {leadBlurb}
        </p>
      ) : null}
      <p className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="tabular text-base font-semibold text-brand-secondary">{fmt(lead.priceCents)}</span>
        {settings.orderingEnabled ? (
          <span className="text-[0.6875rem] font-semibold tracking-wide text-brand-secondary/60 uppercase">
            {settings.pickupEnabled
              ? `~${settings.prepMinutes} min pickup`
              : settings.deliveryEnabled
                ? "Delivery available"
                : "Order online"}
          </span>
        ) : null}
      </p>
      {!compact && lead.dietary.length ? (
        <ul className="mt-2 flex flex-wrap gap-1" aria-label="Dietary">
          {lead.dietary.slice(0, 3).map((t) => (
            <li
              key={t}
              className="rounded-full bg-brand-secondary/12 px-2 py-0.5 text-[0.625rem] font-bold tracking-wide text-brand-secondary uppercase ring-1 ring-brand-secondary/22"
            >
              {DIETARY_LABELS[t].short}
            </li>
          ))}
        </ul>
      ) : null}
      <span className="mt-2.5 inline-flex items-center gap-1 text-[0.75rem] font-semibold text-brand-secondary/85">
        View dish
        <ArrowUpRight className="size-3.5" />
      </span>
    </button>
  )
}

function HeroCopy({
  settings,
  fulfillment,
  cityShort,
  className,
}: {
  settings: Settings
  fulfillment: string[]
  cityShort: string
  className?: string
}) {
  return (
    <div className={className}>
      <p className="eyebrow text-ink-soft">{HERO_EYEBROW}</p>
      <h1 className="mt-5">
        <HeroTitleArt variant="desktop" title={settings.heroTitle} />
      </h1>
      <p className="mt-6 max-w-lg text-[0.85rem] leading-relaxed text-ink-soft md:text-[0.9rem]">{settings.heroIntro}</p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <a
          href="#menu"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[0.9375rem] font-medium text-paper transition hover:bg-ink/85"
        >
          {settings.orderingEnabled ? "Start an order" : "See the menu"}
          <ArrowUpRight className="size-4" />
        </a>
        <a
          href="#plates"
          className="inline-flex h-12 items-center gap-2 rounded-full px-5 text-[0.9375rem] font-medium text-ink ring-1 ring-ink/20 transition hover:bg-ink/5"
        >
          Ismail Specials
          <ArrowDown className="size-4" />
        </a>
      </div>

      <dl className="mt-10 grid grid-cols-1 gap-x-8 gap-y-4 border-t border-line pt-6 text-sm sm:grid-cols-3">
        <div>
          <dt className="eyebrow text-ink-soft">Today</dt>
          <dd className="mt-1.5">
            <OpenStatus />
          </dd>
        </div>
        <div>
          <dt className="eyebrow text-ink-soft">Find us</dt>
          <dd className="mt-1.5 font-medium">
            {settings.addressLine2 ? `${cityShort} · 2 locations` : settings.addressLine}
          </dd>
        </div>
        <div>
          <dt className="eyebrow text-ink-soft">Order</dt>
          <dd className="mt-1.5 font-medium capitalize">
            {settings.orderingEnabled && fulfillment.length ? fulfillment.join(" & ") : "Paused online"}
          </dd>
        </div>
      </dl>
    </div>
  )
}

export function Hero() {
  const { settings, dishes, categories } = useStore()
  const { openDish } = useDishDialog()
  const visible = dishes.filter((d) => d.available)
  const lead = visible.find((d) => d.featured && d.imageUrl) ?? visible.find((d) => d.imageUrl) ?? null
  const side = visible.filter((d) => d.imageUrl && d.id !== lead?.id).slice(0, 2)
  const fmt = (c: number) => formatPrice(c, settings.currency, settings.locale)

  const fulfillment = [settings.pickupEnabled && "pickup", settings.deliveryEnabled && "delivery"].filter(
    Boolean,
  ) as string[]
  const leadCategory = lead ? categories.find((c) => c.id === lead.categoryId) : null
  const leadBlurb = lead?.tagline?.trim() || lead?.description?.trim() || ""
  const cityShort = settings.city.split(",")[0]?.trim() || settings.city

  const plate = lead ? (
    <DishPlateStage
      className="w-full"
      imageUrl={lead.imageUrl}
      imageAlt={lead.imageAlt}
      accent={lead.accent}
      ringWords={lead.ingredients}
      sizes="(min-width: 1024px) 32rem, min(80vw, 21rem)"
      priority
      plateSpin
      ringSpin
      onPlateClick={() => openDish(lead.id)}
      plateLabel={`${lead.name}, ${fmt(lead.priceCents)}. View dish`}
    >
      {side[0] ? (
        <button
          type="button"
          onClick={() => openDish(side[0].id)}
          aria-label={`${side[0].name}. View dish`}
          className="absolute bottom-[-2%] left-[-4%] z-2 hidden w-[34%] rounded-full sm:block lg:left-[-8%]"
        >
          <DishImage src={side[0].imageUrl} alt={side[0].imageAlt} sizes="240px" />
        </button>
      ) : null}
      {side[1] ? (
        <button
          type="button"
          onClick={() => openDish(side[1].id)}
          aria-label={`${side[1].name}. View dish`}
          className="absolute top-[-1%] left-[-2%] z-2 hidden w-[22%] rounded-full md:block"
        >
          <DishImage src={side[1].imageUrl} alt={side[1].imageAlt} sizes="160px" />
        </button>
      ) : null}
    </DishPlateStage>
  ) : null

  return (
    <section className="grain relative pt-[var(--site-chrome-h)]">
      {/* Mobile — editorial cover: plate, then cream panel */}
      <div className="relative pt-3 lg:hidden lg:pt-0">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[min(58vh,26rem)] bg-[radial-gradient(ellipse_90%_80%_at_50%_-5%,rgb(235_213_200/0.14),transparent_68%)]"
        />

        {lead ? (
          <div className="relative z-10 mx-auto max-w-md overflow-visible px-5 pb-2">
            {/* Padding reserves ring/placemat bleed so nothing sits under the fixed header. */}
            <div className="relative mx-auto w-full max-w-[20.5rem] pt-[8%] pb-[10%]">{plate}</div>
          </div>
        ) : null}

        <div className="relative z-0 mt-4 rounded-t-[2.35rem] border-t border-brand-secondary/25 bg-brand-secondary px-6 pt-8 pb-10 text-brand-primary shadow-[0_-12px_40px_-24px_rgb(0_0_0_/_0.25)] [--brand:#b5453a] [--ink:var(--brand-primary)]">
          <div className="flex items-center justify-between gap-3 border-b border-brand-primary/10 pb-4">
            <p className="text-[0.625rem] font-bold tracking-[0.24em] text-brand-primary/55 uppercase">
              {settings.name}
            </p>
            <OpenStatus className="text-[0.75rem] font-semibold text-brand-primary/88" />
          </div>

          <div className="mt-5 text-center">
          <p className="mx-auto max-w-[28rem] border-b border-brand-primary/14 pb-5 text-[0.8125rem] font-bold leading-[1.7] tracking-[0.22em] text-brand-primary uppercase">
            {HERO_EYEBROW_LINE1}
            <br />
            {HERO_EYEBROW_LINE2}
          </p>

          <h1 className="mt-6 flex justify-center">
            <HeroTitleArt variant="mobile" title={settings.heroTitle} />
          </h1>

          <p className="mx-auto mt-5 max-w-[38ch] text-[1.0625rem] leading-[1.55] font-medium text-brand-primary/78">
            {settings.heroIntro}
          </p>

          <p className="mt-6 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-[0.75rem] leading-snug">
            <span className="font-bold tracking-[0.12em] text-brand-primary/62 uppercase">
              {settings.orderingEnabled && fulfillment.length ? fulfillment.join(" · ") : "Order paused"}
            </span>
            <span aria-hidden className="font-normal text-brand-primary/28">
              |
            </span>
            <span className="text-[0.8125rem] font-semibold text-brand-primary/88">
              {settings.tagline}
              {cityShort ? (
                <>
                  <span aria-hidden className="text-brand-primary/35">
                    {" "}
                    ·{" "}
                  </span>
                  <span className="font-medium text-brand-primary/72">{cityShort}</span>
                </>
              ) : null}
            </span>
          </p>
          </div>

          <div className="mt-7 flex flex-col gap-2.5">
            <a
              href="#menu"
              className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-brand-primary px-6 text-[0.9375rem] font-semibold text-brand-secondary shadow-[0_14px_36px_-22px_rgb(19_41_75_/_0.55)]"
            >
              {settings.orderingEnabled ? "Start an order" : "See the menu"}
              <ArrowUpRight className="size-4" />
            </a>
            <a
              href="#plates"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full text-[0.875rem] font-semibold text-brand-primary ring-1 ring-brand-primary/30 transition hover:bg-brand-primary/[0.06]"
            >
              Explore Ismail Specials
              <ArrowDown className="size-4" strokeWidth={2.25} />
            </a>
          </div>
        </div>
      </div>

      {/* Desktop */}
      <div className="mx-auto hidden max-w-[1440px] grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-center gap-10 px-4 pb-6 sm:px-8 md:pt-16 lg:grid lg:min-h-[calc(100svh-var(--site-chrome-h))] lg:px-12 lg:pt-6 lg:pb-16">
        <HeroCopy settings={settings} fulfillment={fulfillment} cityShort={cityShort} className="relative z-10 max-w-2xl" />

        {lead ? (
          <div className="relative flex min-w-0 justify-center px-[6%] py-8 lg:justify-end lg:px-0 lg:py-10">
            <div className="relative w-full max-w-[32rem] lg:max-w-[min(42rem,100%)]">
              {plate}
              <ChefPickCard
                lead={lead}
                leadCategory={leadCategory}
                leadBlurb={leadBlurb}
                fmt={fmt}
                settings={settings}
                onClick={() => openDish(lead.id)}
                className="absolute right-[4%] bottom-[6%] z-10 hidden max-w-[min(17.5rem,calc(100%-1.5rem))] lg:block"
              />
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}