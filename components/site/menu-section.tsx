"use client"

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import { ChevronDown, Minus, Plus } from "lucide-react"
import { useMediaQuery } from "@/hooks/use-media-query"
import type { MenuGroup } from "@/lib/menu-section"
import { useStore } from "@/components/providers/store-provider"
import { useCart } from "@/components/providers/cart-provider"
import { MAX_QUANTITY } from "@/lib/checkout-schema"
import { formatPrice } from "@/lib/money"
import { DIETARY_LABELS } from "@/lib/labels"
import { dishMenuBlurb } from "@/lib/dish-menu-blurb"
import { buildMenuGroups } from "@/lib/menu-section"
import { dishPath } from "@/lib/site-links"
import {
  MENU_STREAM_FILTER_LABELS,
  MENU_STREAM_FILTERS,
  categoryMenuStream,
  type MenuStreamFilter,
} from "@/lib/menu-stream"
import type { Dish } from "@/lib/types"
import { DishImage } from "./dish-image"
import { MenuStreamIcon } from "./menu-stream-icon"
import { cn } from "@/lib/utils"

function MenuStreamFilterLabel({ lane }: { lane: MenuStreamFilter }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {lane !== "all" ? <MenuStreamIcon stream={lane} /> : null}
      {MENU_STREAM_FILTER_LABELS[lane]}
    </span>
  )
}

export function MenuSection() {
  const { categories, dishes, settings } = useStore()
  const [stream, setStream] = useState<MenuStreamFilter>("all")
  const [active, setActive] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState<string | null>(null)
  const mobileAccordion = useMediaQuery("(max-width: 1023px)")
  const tabsRef = useRef<HTMLDivElement>(null)

  const groups = useMemo(() => buildMenuGroups(categories, dishes, stream), [categories, dishes, stream])

  const streamCounts = useMemo(() => {
    const counts: Record<MenuStreamFilter, number> = { all: dishes.length, veg: 0, egg: 0, "non-veg": 0 }
    for (const c of categories) {
      const lane = categoryMenuStream(c)
      const n = dishes.filter((d) => d.categoryId === c.id).length
      if (n) counts[lane] += n
    }
    return counts
  }, [categories, dishes])

  // Highlight the category currently on screen: the last section whose top has
  // reached the spot where a tapped tab lands it (the page's scroll-padding plus
  // the section's scroll-margin, read from the CSS so the two never disagree).
  useEffect(() => {
    const els = groups.map((g) => document.getElementById(`cat-${g.id}`)).filter(Boolean) as HTMLElement[]
    if (!els.length) return
    let frame = 0
    const update = () => {
      frame = 0
      const line =
        (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) +
        (parseFloat(getComputedStyle(els[0]).scrollMarginTop) || 0) +
        8
      let current = els[0]
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el
      setActive(current.id.replace("cat-", ""))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    schedule()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [groups])

  useEffect(() => {
    const tab = tabsRef.current?.querySelector<HTMLElement>(`[data-tab="${active}"]`)
    if (tab && tabsRef.current) {
      tabsRef.current.scrollTo({ left: tab.offsetLeft - 16, behavior: "smooth" })
    }
  }, [active])

  useEffect(() => {
    const first = groups[0]?.id ?? null
    setActive(first)
    setMobileOpen(first)
  }, [stream, groups])

  const focusCategory = (id: string) => {
    setActive(id)
    if (mobileAccordion) setMobileOpen(id)
    requestAnimationFrame(() => {
      document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }

  const orderModes = [settings.pickupEnabled && "pickup", settings.deliveryEnabled && "delivery"].filter(Boolean)

  return (
    <section id="menu" className="section-light relative scroll-mt-16 pt-14 pb-24 sm:pt-16 md:pt-20">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <header className="max-w-md">
          <p className="text-[0.6875rem] font-bold tracking-[0.24em] text-ink-soft uppercase">Browse · Order</p>
          <h2 className="mt-3 font-display text-[clamp(2.25rem,6vw,3.25rem)] leading-[0.95] font-[420] tracking-[-0.02em] text-ink">
            Ismail Menu
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft">
            Biryani, starters, curries & more.{" "}
            {settings.orderingEnabled
              ? `Veg, egg, and non-veg${
                  orderModes.length
                    ? ` — order for ${orderModes.join(" or ")} across Vijayawada.`
                    : " across Vijayawada."
                }`
              : "Online ordering is paused — browse here and visit us when you are ready."}
          </p>
        </header>
      </div>

      {/* Sticky category + filter bar */}
      <div className="sticky top-[var(--site-chrome-h)] z-30 mt-10 overflow-x-clip border-y border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center gap-4 px-4 sm:px-8 lg:px-12">
          <div ref={tabsRef} className="no-scrollbar -mx-1 flex min-w-0 flex-1 gap-1 overflow-x-auto px-1 py-2.5">
            {groups.map((g) => (
              <a
                key={g.id}
                href={`#cat-${g.id}`}
                data-tab={g.id}
                aria-current={active === g.id ? "true" : undefined}
                onClick={(e) => {
                  if (mobileAccordion) {
                    e.preventDefault()
                    focusCategory(g.id)
                  }
                }}
                className={cn(
                  "relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1",
                  active === g.id ? "bg-ink text-paper" : "text-ink/75 hover:bg-ink/5 hover:text-ink",
                )}
              >
                {g.name}
              </a>
            ))}
          </div>
          <div
            className="hidden shrink-0 rounded-full bg-ink/[0.06] p-1 ring-1 ring-ink/10 md:flex"
            role="group"
            aria-label="Menu type"
          >
            {MENU_STREAM_FILTERS.map((lane) => (
              <button
                key={lane}
                type="button"
                disabled={streamCounts[lane] === 0}
                aria-pressed={stream === lane}
                onClick={() => setStream(lane)}
                className={cn(
                  "relative rounded-full px-3.5 py-1.5 text-[0.8125rem] font-semibold transition pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5 disabled:cursor-not-allowed disabled:opacity-35",
                  stream === lane ? "bg-ink text-paper shadow-sm" : "text-ink-soft hover:text-ink",
                )}
              >
                <MenuStreamFilterLabel lane={lane} />
              </button>
            ))}
          </div>
        </div>
        <div
          className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-line px-4 py-2 md:hidden"
          role="group"
          aria-label="Menu type"
        >
          {MENU_STREAM_FILTERS.map((lane) => (
            <button
              key={lane}
              type="button"
              disabled={streamCounts[lane] === 0}
              aria-pressed={stream === lane}
              onClick={() => setStream(lane)}
              className={cn(
                "relative shrink-0 rounded-full px-3.5 py-1.5 text-[0.8125rem] font-semibold ring-1 transition pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5 disabled:opacity-35",
                stream === lane ? "bg-ink text-paper ring-ink" : "text-ink-soft ring-ink/15",
              )}
            >
              <MenuStreamFilterLabel lane={lane} />
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        {groups.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-display text-2xl">
              {stream === "all"
                ? "Nothing on the menu right now."
                : `Nothing on the ${MENU_STREAM_FILTER_LABELS[stream].toLowerCase()} menu right now.`}
            </p>
            <button type="button" onClick={() => setStream("all")} className="mt-4 text-sm font-medium underline underline-offset-4">
              Show full menu
            </button>
          </div>
        ) : null}
        {groups.map((g) => (
          <MenuCategoryBlock
            key={g.id}
            group={g}
            mobileAccordion={mobileAccordion}
            mobileOpen={mobileOpen}
            onMobileToggle={(id, open) => setMobileOpen(open ? id : null)}
          />
        ))}
        <p className="pt-8 text-sm text-ink-soft">
          Allergen information is listed on every dish. Tell us about allergies when you order — our kitchen handles
          all 14 major allergens, so we can&apos;t guarantee any dish is completely free of traces.
        </p>
      </div>
    </section>
  )
}

function dishCount(group: MenuGroup) {
  return group.subsections.reduce((n, s) => n + s.dishes.length, 0)
}

function CategoryHeading({ group, compact }: { group: MenuGroup; compact?: boolean }) {
  return (
  <>
      <h3
        className={cn(
          "font-display font-semibold tracking-[-0.03em] text-ink",
          compact
            ? "text-left text-[clamp(1.65rem,6vw,2.1rem)] leading-tight"
            : "text-[clamp(2.1rem,5vw,2.75rem)] leading-[0.95] lg:sticky lg:top-40 lg:text-4xl",
        )}
      >
        {group.name}
      </h3>
      {group.note ? (
        <p className={cn("mt-2 text-ink-soft", compact ? "text-sm" : "mt-3 text-base lg:sticky lg:top-[12.75rem]")}>
          {group.note}
        </p>
      ) : null}
    </>
  )
}

function SubcategoryHeading({ name }: { name: string }) {
  return (
    <h4 className="mb-5">
      <span className="inline-flex max-w-full items-center rounded-lg bg-ink/[0.07] px-4 py-2.5 font-display text-[1.2rem] font-semibold tracking-[-0.02em] text-ink ring-1 ring-ink/12 sm:text-[1.35rem]">
        {name}
      </span>
    </h4>
  )
}

function DishList({ dishes }: { dishes: Dish[] }) {
  return (
    <ul className="grid gap-x-10 xl:grid-cols-2">
      {dishes.map((d) => (
        <MenuRow key={d.id} dish={d} />
      ))}
    </ul>
  )
}

function MenuSubsections({ group, nestedAccordion }: { group: MenuGroup; nestedAccordion: boolean }) {
  if (!nestedAccordion) {
    return (
      <div className="space-y-12">
        {group.subsections.map((sub) => (
          <div key={sub.name || `${group.id}-default`}>
            {sub.name ? <SubcategoryHeading name={sub.name} /> : null}
            <DishList dishes={sub.dishes} />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-3 border-t border-line pt-4">
      {group.subsections.map((sub, i) => {
        const key = sub.name || `${group.id}-sub-${i}`
        const label = sub.name || group.name
        return (
          <details key={key} className="menu-accordion group/sub rounded-lg bg-ink/[0.03] ring-1 ring-ink/8" open={i === 0}>
            <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3.5">
              <span className="min-w-0 font-display text-lg font-semibold tracking-[-0.02em] text-ink">{label}</span>
              <span className="flex shrink-0 items-center gap-2 text-xs font-medium text-ink-soft">
                {sub.dishes.length} items
                <ChevronDown className="size-4 transition group-open/sub:rotate-180" aria-hidden />
              </span>
            </summary>
            <div className="border-t border-line px-2 pb-3 pt-1">
              <DishList dishes={sub.dishes} />
            </div>
          </details>
        )
      })}
    </div>
  )
}

function MenuCategoryBlock({
  group,
  mobileAccordion,
  mobileOpen,
  onMobileToggle,
}: {
  group: MenuGroup
  mobileAccordion: boolean
  mobileOpen: string | null
  onMobileToggle: (id: string, open: boolean) => void
}) {
  const count = dishCount(group)
  const nestedSubAccordion = mobileAccordion && group.subsections.filter((s) => s.name).length > 1
  const isOpen = !mobileAccordion || mobileOpen === group.id

  return (
    <div
      id={`cat-${group.id}`}
      className="scroll-mt-[4.5rem] border-b border-line last:border-b-0 md:scroll-mt-12"
    >
      <button
        type="button"
        className="flex w-full items-start justify-between gap-4 px-1 py-5 text-left lg:hidden"
        aria-expanded={isOpen}
        aria-controls={`panel-${group.id}`}
        onClick={() => onMobileToggle(group.id, mobileOpen !== group.id)}
      >
        <div className="min-w-0 flex-1">
          <CategoryHeading group={group} compact />
          <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-ink-soft">{count} dishes</p>
        </div>
        <ChevronDown
          className={cn("mt-2 size-6 shrink-0 text-ink transition", isOpen && "rotate-180")}
          aria-hidden
        />
      </button>

      <div
        id={`panel-${group.id}`}
        className={cn(
          "grid gap-x-12 pb-6 lg:grid lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:py-16",
          !isOpen && "max-lg:hidden",
        )}
      >
        <div className="mb-8 hidden lg:mb-0 lg:block">
          <CategoryHeading group={group} />
          <p className="mt-4 text-xs font-medium text-ink-soft">{count} dishes</p>
        </div>
        <MenuSubsections group={group} nestedAccordion={nestedSubAccordion && isOpen} />
      </div>
    </div>
  )
}

function MenuRow({ dish }: { dish: Dish }) {
  const { settings } = useStore()
  const { add, setQuantity, lines } = useCart()
  const inCart = lines.find((l) => l.dishId === dish.id)?.quantity ?? 0
  const canOrder = dish.available && settings.orderingEnabled
  const blurb = dishMenuBlurb(dish)

  return (
    <li className="relative flex gap-4 border-b border-line py-5 last:border-b-0 sm:gap-5 xl:[&:nth-last-child(2):nth-child(odd)]:border-b-0">
      <Link
        href={dishPath(dish.id)}
        scroll={false}
        className="flex min-w-0 flex-1 gap-4 text-left sm:gap-5"
        aria-label={`${dish.name}. View details`}
      >
        <DishImage
          src={dish.imageUrl}
          alt=""
          sizes="96px"
          className={cn("w-[4.75rem] shrink-0 sm:w-24", !dish.available && "opacity-50 grayscale")}
        />
        <span className="min-w-0 flex-1 pt-1">
          <span className="flex items-baseline gap-3">
            <span className="font-display text-xl leading-tight text-ink">{dish.name}</span>
            <span className="tabular ml-auto shrink-0 text-[0.9375rem] font-medium text-ink">
              {formatPrice(dish.priceCents, settings.currency, settings.locale)}
            </span>
          </span>
          {blurb ? (
            <span className="mt-1.5 line-clamp-2 block text-[0.8125rem] leading-snug text-ink-soft sm:text-[0.875rem]">
              {blurb}
            </span>
          ) : null}
          <span className="mt-2 flex flex-wrap items-center gap-1.5">
            {!dish.available ? (
              <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-semibold text-brand">Sold out</span>
            ) : null}
            {dish.dietary.map((t) => (
              <abbr
                key={t}
                title={DIETARY_LABELS[t].label}
                className="rounded-full px-2 py-0.5 text-xs font-semibold text-moss no-underline ring-1 ring-moss/25"
              >
                {DIETARY_LABELS[t].short}
              </abbr>
            ))}
          </span>
        </span>
      </Link>
      {canOrder ? (
        inCart > 0 ? (
          <div
            className="mt-1 flex h-11 shrink-0 items-center self-start rounded-full bg-ink text-paper ring-1 ring-ink/15"
            aria-label={`${dish.name} quantity ${inCart}`}
          >
            <button
              type="button"
              onClick={() => setQuantity(dish.id, inCart - 1)}
              className="grid size-11 place-items-center rounded-full transition hover:bg-paper/10"
              aria-label={`Remove one ${dish.name}`}
            >
              <Minus className="size-4" />
            </button>
            <span className="tabular min-w-6 px-0.5 text-center text-sm font-semibold">{inCart}</span>
            <button
              type="button"
              onClick={() => setQuantity(dish.id, inCart + 1)}
              disabled={inCart >= MAX_QUANTITY}
              className="grid size-11 place-items-center rounded-full transition hover:bg-paper/10 disabled:opacity-35"
              aria-label={`Add one ${dish.name}`}
            >
              <Plus className="size-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => add(dish)}
            aria-label={`Add ${dish.name} to order`}
            className="mt-1 grid size-11 shrink-0 place-items-center self-start rounded-full text-ink ring-1 ring-ink/20 transition hover:bg-ink hover:text-paper"
          >
            <Plus className="size-5" />
          </button>
        )
      ) : null}
    </li>
  )
}
