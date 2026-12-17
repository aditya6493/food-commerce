"use client"

import Image from "next/image"
import { ArrowUpRight, ChefHat, Package, ShoppingBag } from "lucide-react"
import { useStore } from "@/components/providers/store-provider"
import { useDishDialog } from "@/components/providers/dish-dialog-provider"
import { HeroActionCard } from "@/components/site/hero-action-card"
import { ReserveTableCard } from "@/components/site/reserve-table-card"
import { formatPrice } from "@/lib/money"
import { SITE_PATHS, telHref } from "@/lib/site-links"
import type { Dish, Settings } from "@/lib/types"
import { HeroMobileCustomerBackdrop, HeroMobileWordmark } from "./hero-mobile-viewport"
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
  const isMobileArt = variant === "mobile"
  return (
    <>
      <span className="sr-only">{title}</span>
      <Image
        src={HERO_TITLE_ART[variant]}
        alt=""
        width={isMobileArt ? 7509 : 7677}
        height={isMobileArt ? 4780 : 5214}
        priority
        unoptimized
        className={cn(
          "mx-auto block h-auto w-full max-w-full",
          variant === "desktop" ? "max-w-[min(100%,34rem)]" : "max-w-[min(100%,22rem)]",
        )}
      />
    </>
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
          href={SITE_PATHS.menu}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[0.9375rem] font-medium text-paper transition hover:bg-ink/85"
        >
          {settings.orderingEnabled ? "Online orders" : "See the menu"}
          <ArrowUpRight className="size-4" />
        </a>
        <a
          href={SITE_PATHS.combos}
          className="inline-flex h-12 items-center gap-2 rounded-full px-5 text-[0.9375rem] font-medium text-ink ring-1 ring-ink/20 transition hover:bg-ink/5"
        >
          Takeaway orders
          <Package className="size-4" />
        </a>
        <a
          href={telHref(settings.phone) ?? SITE_PATHS.visit}
          className="inline-flex h-12 items-center gap-2 rounded-full px-5 text-[0.9375rem] font-medium text-ink ring-1 ring-ink/20 transition hover:bg-ink/5"
        >
          Book catering
          <ArrowUpRight className="size-4" />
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
  const { settings, dishes } = useStore()
  const { openDish } = useDishDialog()
  const visible = dishes.filter((d) => d.available)
  const lead = visible.find((d) => d.featured && d.imageUrl) ?? visible.find((d) => d.imageUrl) ?? null
  const side = visible.filter((d) => d.imageUrl && d.id !== lead?.id).slice(0, 2)
  const fmt = (c: number) => formatPrice(c, settings.currency, settings.locale)

  const fulfillment = [settings.pickupEnabled && "pickup", settings.deliveryEnabled && "delivery"].filter(
    Boolean,
  ) as string[]
  const cityShort = settings.city.split(",")[0]?.trim() || settings.city
  const locationHint = settings.addressLine2 ? "Bhavanipuram or Autonagar — we'll confirm by phone." : undefined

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
      spinFromLg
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
      {/* Mobile — first viewport + copy and CTAs (no hero plate) */}
      <div className="relative lg:hidden">
        <div className="relative min-h-[calc(100svh-var(--site-chrome-h))] overflow-hidden">
          <HeroMobileCustomerBackdrop />

          <div className="relative z-10 min-h-[calc(100svh-var(--site-chrome-h))] px-6 pt-4 text-brand-secondary">
            <div className="flex min-h-[calc(100svh-var(--site-chrome-h))] flex-col items-center justify-center px-1 pb-10 text-center -translate-y-[60px]">
              <p className="mx-auto max-w-[28rem] text-[0.75rem] font-bold leading-[1.65] tracking-[0.2em] text-brand-secondary/90 uppercase sm:text-[0.8125rem]">
                {HERO_EYEBROW_LINE1}
                <br />
                {HERO_EYEBROW_LINE2}
              </p>
              <h1 className="mt-5 flex w-full justify-center sm:mt-6">
                <HeroMobileWordmark title={settings.heroTitle} />
              </h1>
            </div>
          </div>
        </div>

        <div
          id="book"
          className="relative z-0 scroll-mt-[var(--site-chrome-h)] scroll-mb-[calc(4.25rem+1.5rem+env(safe-area-inset-bottom))] rounded-none border-t border-brand-secondary/25 bg-brand-secondary px-6 pt-7 pb-10 text-brand-primary shadow-[0_-12px_40px_-24px_rgb(0_0_0_/_0.25)] lg:scroll-mb-0 [--brand:#b5453a] [--ink:var(--brand-primary)]"
        >
          <div className="grid grid-cols-2 gap-3">
            <HeroActionCard
              compact
              emphasis="primary"
              className="h-full"
              href={SITE_PATHS.menu}
              eyebrow="Order online"
              title={settings.orderingEnabled ? "Online orders" : "See the menu"}
              description={
                settings.orderingEnabled && fulfillment.length
                  ? settings.deliveryEnabled
                    ? "From our kitchen to your door — the same biryani thousands of customers loved for 21 years."
                    : "Pick your favourites from the full menu and checkout in minutes."
                  : "Every dish on the menu — online ordering is paused for now."
              }
              cta={settings.orderingEnabled ? "Order now" : "Browse menu"}
              icon={<ShoppingBag strokeWidth={2} />}
            />
            <HeroActionCard
              compact
              className="h-full"
              href={SITE_PATHS.combos}
              eyebrow="Takeaway"
              title="Takeaway orders"
              description={
                settings.orderingEnabled && fulfillment.includes("pickup")
                  ? "We pack it hot at the counter — perfect for the drive home or the office."
                  : "Hot biryani to go from Bhavanipuram or Autonagar when we're open."
              }
              cta="Order takeaway"
              icon={<Package strokeWidth={2} />}
            />
            <ReserveTableCard compact locationHint={locationHint} className="h-full" />
            <HeroActionCard
              compact
              className="h-full"
              href={telHref(settings.phone) ?? SITE_PATHS.visit}
              eyebrow="Events & gatherings"
              title="Book catering"
              description={
                settings.phone
                  ? `Spreads for parties, pujas, and office lunches — call ${settings.phone} to plan.`
                  : "Big trays and spreads for gatherings — we'll help you size the order."
              }
              cta="Call us"
              icon={<ChefHat strokeWidth={2} />}
            />
          </div>
        </div>

        <div className="relative z-10 bg-brand-primary px-6 pt-6 pb-6 text-brand-secondary">
          <p className="mx-auto max-w-[38ch] text-center text-[1.0625rem] leading-[1.55] font-medium text-brand-secondary/78">
            {settings.heroIntro}
          </p>
        </div>

        <Image
          src="/images/hero/mobile-hero-dumdaar.svg"
          alt=""
          width={10000}
          height={10000}
          priority
          unoptimized
          className="block h-auto w-full max-w-none"
        />
      </div>

      {/* Desktop */}
      <div className="mx-auto hidden max-w-[1440px] grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-center gap-10 px-4 pb-6 sm:px-8 md:pt-16 lg:grid lg:min-h-[calc(100svh-var(--site-chrome-h))] lg:px-12 lg:pt-6 lg:pb-16">
        <HeroCopy
          settings={settings}
          fulfillment={fulfillment}
          cityShort={cityShort}
          className="relative z-10 max-w-2xl"
        />

        {lead ? (
          <div className="relative flex min-w-0 justify-center px-[6%] py-8 lg:justify-end lg:px-0 lg:py-10">
            <div className="relative w-full max-w-[32rem] lg:max-w-[min(42rem,100%)]">
              {plate}
              <ReserveTableCard
                locationHint={locationHint}
                className="absolute right-[4%] bottom-[6%] z-10 hidden w-[min(19.5rem,calc(100%-1.5rem))] lg:block"
              />
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}