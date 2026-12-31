"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { memo, useEffect, useMemo, useRef, useState } from "react"
import { Minus, Plus } from "lucide-react"
import { buildMenuGroups, type MenuGroup } from "@/lib/menu-section"
import { POS_MENU_CATEGORY_ORDER, posMenuGroupId } from "@/lib/pos-menu-import"
import { useStore } from "@/components/providers/store-provider"
import { useCart } from "@/components/providers/cart-provider"
import { MAX_QUANTITY } from "@/lib/checkout-schema"
import { formatPrice } from "@/lib/money"
import { DIETARY_LABELS } from "@/lib/labels"
import { dishMenuBlurb } from "@/lib/dish-menu-blurb"
import { dishPath, SITE_SHOW_DISH_PLUS_ICON } from "@/lib/site-links"
import {
  MENU_STREAM_FILTER_LABELS,
  MENU_STREAM_FILTERS,
  categoryMenuStream,
  dishMenuStream,
  MENU_STREAM_LABELS,
  type MenuStreamFilter,
} from "@/lib/menu-stream"
import type { Dish } from "@/lib/types"
import { MenuStreamIcon } from "./menu-stream-icon"
import { cn } from "@/lib/utils"

/** Height of the sticky dietary filter row (keep in sync with aside `top` + category `scroll-mt`). */
const MENU_FILTER_STICKY = "3.25rem"

function MenuStreamFilterLabel({ lane, bold }: { lane: MenuStreamFilter; bold?: boolean }) {
  return (
    <span className={cn("inline-flex items-center", bold ? "gap-2 text-sm font-bold" : "gap-1.5")}>
      {lane !== "all" ? <MenuStreamIcon stream={lane} className={bold ? "size-4" : undefined} /> : null}
      {MENU_STREAM_FILTER_LABELS[lane]}
    </span>
  )
}

function menuStreamFilterPillClass(active: boolean) {
  return cn(
    "inline-flex items-center rounded-full px-4 py-2 text-[0.8125rem] font-bold tracking-wide transition disabled:opacity-35",
    active ? "bg-ink text-paper" : "text-ink-soft ring-1 ring-ink/15 hover:bg-ink/[0.04] hover:text-ink",
  )
}

function MenuStreamFilters({
  stream,
  streamCounts,
  onStream,
}: {
  stream: MenuStreamFilter
  streamCounts: Record<MenuStreamFilter, number>
  onStream: (lane: MenuStreamFilter) => void
}) {
  return (
  <>
      {MENU_STREAM_FILTERS.map((lane) => (
        <button
          key={lane}
          type="button"
          disabled={streamCounts[lane] === 0}
          aria-pressed={stream === lane}
          onClick={() => onStream(lane)}
          className={menuStreamFilterPillClass(stream === lane)}
        >
          <MenuStreamFilterLabel lane={lane} />
        </button>
      ))}
    </>
  )
}

export function MenuSection() {
  const { categories, dishes, settings } = useStore()
  const [stream, setStream] = useState<MenuStreamFilter>("all")
  const [active, setActive] = useState<string | null>(null)
  const asideNavRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<string | null>(null)
  const scrollSpySuppressed = useRef(false)
  const prevStream = useRef<MenuStreamFilter | null>(null)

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
    const first = groups[0]?.id ?? null
    if (!first) {
      activeRef.current = null
      setActive(null)
      return
    }
    if (!activeRef.current || !groups.some((g) => g.id === activeRef.current)) {
      activeRef.current = first
      setActive(first)
    }
  }, [groups])

  useEffect(() => {
    const sectionEls = groups.map((g) => document.getElementById(`cat-${g.id}`)).filter(Boolean) as HTMLElement[]
    if (!sectionEls.length) return

    let scrollLine = 0
    const measureLine = () => {
      scrollLine =
        (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) +
        (parseFloat(getComputedStyle(sectionEls[0]).scrollMarginTop) || 0) +
        8
    }
    measureLine()

    let frame = 0
    const update = () => {
      frame = 0
      if (scrollSpySuppressed.current) return

      const firstTop = sectionEls[0].getBoundingClientRect().top
      const lastBottom = sectionEls[sectionEls.length - 1].getBoundingClientRect().bottom
      let current = sectionEls[0]
      if (firstTop > scrollLine) {
        current = sectionEls[0]
      } else if (lastBottom <= scrollLine) {
        current = sectionEls[sectionEls.length - 1]
      } else {
        for (const el of sectionEls) if (el.getBoundingClientRect().top <= scrollLine) current = el
      }
      const id = current.id.replace("cat-", "")
      if (id === activeRef.current) return
      activeRef.current = id
      setActive(id)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    schedule()
    const onResize = () => {
      measureLine()
      schedule()
    }
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", onResize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", onResize)
    }
  }, [groups])

  const scrollAsideToActive = (id: string) => {
    const nav = asideNavRef.current
    const tab = nav?.querySelector<HTMLElement>(`[data-tab="${id}"]`)
    if (!nav || !tab) return
    const tabTop = tab.offsetTop
    const tabBottom = tabTop + tab.offsetHeight
    const viewTop = nav.scrollTop
    const viewBottom = viewTop + nav.clientHeight
    if (tabTop < viewTop) nav.scrollTop = tabTop
    else if (tabBottom > viewBottom) nav.scrollTop = tabBottom - nav.clientHeight
  }

  useEffect(() => {
    if (prevStream.current === null) {
      prevStream.current = stream
      return
    }
    if (prevStream.current === stream) return
    prevStream.current = stream

    const first = groups[0]?.id ?? null
    if (!first) return

    activeRef.current = first
    setActive(first)
    scrollSpySuppressed.current = true
    const releaseSpy = window.setTimeout(() => {
      scrollSpySuppressed.current = false
    }, 480)

    requestAnimationFrame(() => {
      document.getElementById(`cat-${first}`)?.scrollIntoView({ behavior: "smooth", block: "start" })
    })

    return () => window.clearTimeout(releaseSpy)
  }, [stream, groups])

  const focusCategory = (id: string) => {
    activeRef.current = id
    setActive(id)
    requestAnimationFrame(() => scrollAsideToActive(id))
    scrollSpySuppressed.current = true
    window.setTimeout(() => {
      scrollSpySuppressed.current = false
    }, 520)
    requestAnimationFrame(() => {
      document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }

  const orderModes = [settings.pickupEnabled && "pickup", settings.deliveryEnabled && "delivery"].filter(Boolean)

  return (
    <section
      id="menu"
      className="section-light relative scroll-mt-[var(--site-chrome-h)] pt-[calc(var(--site-chrome-h)+1.25rem)] pb-24 sm:pt-[calc(var(--site-chrome-h)+1.5rem)] md:pt-[calc(var(--site-chrome-h)+2rem)]"
      style={{ ["--menu-filter-sticky-h" as string]: MENU_FILTER_STICKY }}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <header className="max-w-2xl">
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

      <div
        className="sticky top-[var(--site-chrome-h)] z-30 mt-4 border-b border-line bg-paper will-change-transform [transform:translateZ(0)] sm:mt-5"
        role="group"
        aria-label="Menu type"
      >
        <div className="no-scrollbar mx-auto flex max-w-[1440px] flex-wrap items-center gap-2 overflow-x-auto px-4 py-2 sm:px-8 lg:flex-wrap lg:px-12">
          <MenuStreamFilters stream={stream} streamCounts={streamCounts} onStream={setStream} />
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] gap-x-4 px-3 sm:grid-cols-[minmax(0,10.25rem)_minmax(0,1fr)] sm:gap-x-6 sm:px-8 md:grid-cols-[minmax(0,11.5rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] lg:gap-x-10 lg:px-12 xl:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] xl:gap-x-14">
        <aside className="relative z-20 min-w-0 border-r border-line/80 pr-1 sm:pr-2" aria-label="Menu categories">
          <div
            ref={asideNavRef}
            className="sticky top-[calc(var(--site-chrome-h)+var(--menu-filter-sticky-h))] z-20 max-h-[calc(100svh-var(--site-chrome-h)-var(--menu-filter-sticky-h)-4.25rem-1rem-env(safe-area-inset-bottom))] self-start overflow-y-auto overscroll-contain pt-6 pb-6 [-webkit-overflow-scrolling:touch] lg:max-h-[calc(100svh-var(--site-chrome-h)-var(--menu-filter-sticky-h)-0.5rem)]"
          >
            <p className="mb-3 hidden text-[0.625rem] font-bold tracking-[0.22em] text-ink-soft uppercase sm:block">Categories</p>
            <nav className="flex flex-col gap-0.5 sm:gap-1">
              {groups.map((g) => {
                const on = active === g.id
                const posName = POS_MENU_CATEGORY_ORDER.find((p) => posMenuGroupId(p) === g.id)
                const short =
                  posName === "Chinese Rice & Noodles"
                    ? "Noodles"
                    : posName === "Indian Veg Curries"
                      ? "Veg curries"
                      : posName === "Non-Veg Curries"
                        ? "Curries"
                        : posName === "Lucknowi Special Kebabs"
                          ? "Kebabs"
                          : posName === "Roti & Naans"
                            ? "Breads"
                            : undefined
                return (
                  <a
                    key={g.id}
                    href={`#cat-${g.id}`}
                    data-tab={g.id}
                    title={g.name}
                    aria-current={on ? "true" : undefined}
                    onClick={(e) => {
                      e.preventDefault()
                      focusCategory(g.id)
                    }}
                    className={cn(
                      "flex min-h-11 items-center rounded-r-lg border-l-[3px] py-2 pl-3 pr-2 text-left text-[0.6875rem] font-bold leading-[1.25] tracking-[0.08em] uppercase transition duration-200 sm:min-h-12 sm:py-2.5 sm:pl-3.5 sm:pr-2.5 sm:text-[0.75rem] sm:tracking-[0.1em] lg:text-[0.8125rem] lg:tracking-[0.11em]",
                      on
                        ? "border-brand-primary bg-ink/[0.06] text-ink shadow-[inset_0_0_0_1px_rgb(19_41_75/0.05)]"
                        : "border-transparent text-ink-soft hover:border-ink/20 hover:bg-ink/[0.03] hover:text-ink",
                    )}
                  >
                    {short ? (
                      <>
                        <span className="text-balance sm:hidden">{short}</span>
                        <span className="hidden text-balance md:inline">{g.name}</span>
                        <span className="hidden text-balance sm:inline md:hidden">{short}</span>
                      </>
                    ) : (
                      <span className="text-balance">{g.name}</span>
                    )}
                  </a>
                )
              })}
            </nav>
          </div>
        </aside>

        <div className="min-w-0 pt-6">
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
        {groups.map((g, index) => (
          <MenuCategoryBlock key={g.id} group={g} bannerPriority={index === 0} />
        ))}
        <p className="pt-8 text-sm text-ink-soft">
          Allergen information is listed on every dish. Tell us about allergies when you order — our kitchen handles
          all 14 major allergens, so we can&apos;t guarantee any dish is completely free of traces.
        </p>
        </div>
      </div>
    </section>
  )
}

function dishCount(group: MenuGroup) {
  return group.subsections.reduce((n, s) => n + s.dishes.length, 0)
}

function CategoryCover({
  group,
  size = "md",
  className,
  priority,
}: {
  group: MenuGroup
  size?: "sm" | "md" | "banner"
  className?: string
  priority?: boolean
}) {
  if (size === "banner") {
    return (
      <div
        className={cn(
          "relative aspect-[4/1] w-full overflow-hidden rounded-xl bg-brand-primary shadow-[0_12px_32px_-24px_rgb(19_41_75_/_0.38)] ring-1 ring-ink/10 sm:aspect-[3.6/1] sm:rounded-2xl lg:aspect-[3.35/1]",
          className,
        )}
      >
        <Image
          src={group.imageUrl}
          alt=""
          fill
          sizes="(min-width: 1024px) 52vw, 92vw"
          priority={priority}
          loading={priority ? undefined : "lazy"}
          decoding="async"
          unoptimized={group.imageUrl.startsWith("data:")}
          className="object-cover"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-primary/55 via-transparent to-transparent" />
      </div>
    )
  }

  const frame = cn(
    "category-cover-frame",
    size === "sm" && "w-[3.25rem] aspect-[13/18] sm:w-[3.75rem]",
    size === "md" && "w-[4.25rem] aspect-[13/18] sm:w-20",
    className,
  )
  return (
    <div className={frame}>
      <div className="category-cover">
        <Image
          src={group.imageUrl}
          alt=""
          fill
          sizes={size === "sm" ? "3.75rem" : "5rem"}
          unoptimized={group.imageUrl.startsWith("data:")}
          className="object-cover"
        />
      </div>
    </div>
  )
}

function CategorySectionIntro({ group }: { group: MenuGroup }) {
  return (
    <header className="mt-6">
      {group.note ? (
        <p className="text-[0.6875rem] font-bold tracking-[0.22em] text-ink-soft uppercase">{group.note}</p>
      ) : null}
      <h3 className="mt-2 font-display text-[clamp(2rem,4vw,2.75rem)] leading-[0.95] font-semibold tracking-[-0.03em] text-ink">
        {group.name}
      </h3>
      <div aria-hidden className="mt-5 h-px w-full bg-ink/14" />
    </header>
  )
}

function DishList({ dishes, compact }: { dishes: Dish[]; compact?: boolean }) {
  return (
    <ul className={cn("grid gap-x-10", !compact && "xl:grid-cols-2")}>
      {dishes.map((d) => (
        <MenuRow key={d.id} dish={d} compact={compact} />
      ))}
    </ul>
  )
}

const MenuCategoryBlock = memo(function MenuCategoryBlock({
  group,
  bannerPriority,
}: {
  group: MenuGroup
  bannerPriority?: boolean
}) {
  const count = dishCount(group)
  const dishes = group.subsections.flatMap((sub) => sub.dishes)

  return (
    <div
      id={`cat-${group.id}`}
      className="menu-category-section scroll-mt-[calc(var(--site-chrome-h)+var(--menu-filter-sticky-h)+0.35rem)] border-b border-line last:border-b-0"
    >
      <div id={`panel-${group.id}`} className="pb-10 pt-3 sm:pb-14 sm:pt-4 lg:pb-16">
        <CategoryCover
          group={group}
          size="banner"
          className="rounded-xl sm:rounded-2xl"
          priority={bannerPriority}
        />
        <CategorySectionIntro group={group} />
        <div className="mt-6 sm:mt-8">
          {dishes.length ? (
            <DishList dishes={dishes} compact />
          ) : (
            <p className="text-sm text-ink-soft">No dishes in this category right now. Try another filter or check back soon.</p>
          )}
        </div>
        {count > 0 ? <p className="mt-6 text-xs font-medium text-ink-soft">{count} dishes</p> : null}
      </div>
    </div>
  )
})

const MenuRow = memo(function MenuRow({ dish, compact }: { dish: Dish; compact?: boolean }) {
  const pathname = usePathname()
  const { categories, settings } = useStore()
  const { add, setQuantity, lines } = useCart()
  const inCart = lines.find((l) => l.dishId === dish.id)?.quantity ?? 0
  const canOrder = dish.available && settings.orderingEnabled
  const blurb = dishMenuBlurb(dish)
  const stream = dishMenuStream(dish, categories)
  const extraDietary = dish.dietary.filter((t) => t !== "vegetarian" && t !== "vegan")

  return (
    <li
      className={cn(
        "relative flex gap-3 border-b border-line py-5 last:border-b-0 sm:gap-4",
        !compact && "xl:[&:nth-last-child(2):nth-child(odd)]:border-b-0",
      )}
    >
      <Link
        href={dishPath(dish.id, pathname)}
        scroll={false}
        className="flex min-w-0 flex-1 text-left"
        aria-label={`${dish.name}. View details`}
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <span className="flex min-w-0 items-center gap-2">
              <span className="inline-flex shrink-0 translate-y-px" title={MENU_STREAM_LABELS[stream]}>
                <MenuStreamIcon stream={stream} className="size-4" />
                <span className="sr-only">{MENU_STREAM_LABELS[stream]}</span>
              </span>
              <span className={cn("font-display leading-tight text-ink", compact ? "text-lg" : "text-xl")}>
                {dish.name}
              </span>
            </span>
            <span className="tabular shrink-0 font-medium text-ink text-[0.9375rem]">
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
            {extraDietary.map((t) => (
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
      {canOrder && SITE_SHOW_DISH_PLUS_ICON ? (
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
})
