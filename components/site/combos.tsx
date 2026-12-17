"use client"

import Image from "next/image"
import { useMemo, useState } from "react"
import { Plus, Users } from "lucide-react"
import { useCart } from "@/components/providers/cart-provider"
import { useStore } from "@/components/providers/store-provider"
import { dishMenuBlurb } from "@/lib/dish-menu-blurb"
import { formatPrice } from "@/lib/money"
import { SITE_PATHS } from "@/lib/site-links"
import type { Dish } from "@/lib/types"
import { cn } from "@/lib/utils"

function isComboPack(dish: Dish) {
  return /family pack|jumbo pack/i.test(dish.name)
}

function packKind(name: string) {
  return /jumbo/i.test(name) ? "Jumbo" : "Family"
}

function packLane(dish: Dish) {
  if (dish.dietary.includes("vegetarian")) return "Veg"
  if (/mutton/i.test(dish.name)) return "Mutton"
  if (/chicken/i.test(dish.name)) return "Chicken"
  return "Biryani"
}

const LANES = ["All", "Veg", "Chicken", "Mutton"] as const
type LaneFilter = (typeof LANES)[number]

function servesLabel(name: string) {
  return /jumbo/i.test(name) ? "Feeds 6–8" : "Feeds 3–4"
}

function PackCard({
  dish,
  price,
  orderingEnabled,
  onAdd,
}: {
  dish: Dish
  price: string
  orderingEnabled: boolean
  onAdd: () => void
}) {
  const kind = packKind(dish.name)
  const lane = packLane(dish)
  const canOrder = dish.available && orderingEnabled

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl",
        "bg-[linear-gradient(168deg,#1a345c_0%,#13294b_55%,#0f2240_100%)]",
        "ring-1 ring-brand-secondary/18 transition duration-300",
        "hover:ring-brand-secondary/35 motion-safe:hover:-translate-y-0.5",
      )}
    >
      <PackRibbon kind={kind} />

      <div className="relative aspect-[5/4] w-full overflow-hidden sm:aspect-[16/11]">
        {dish.imageUrl ? (
          <Image
            src={dish.imageUrl}
            alt={dish.imageAlt || dish.name}
            fill
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
            sizes="(min-width: 1024px) 22rem, 50vw"
          />
        ) : (
          <div
            className="absolute inset-0 grid place-items-center text-center text-brand-primary"
            style={{ background: `linear-gradient(145deg, ${dish.accent}, color-mix(in oklab, ${dish.accent} 55%, #13294b))` }}
          >
            <span>
              <span className="block font-display text-3xl leading-none italic">{lane}</span>
              <span className="mt-1 block text-[0.625rem] font-bold tracking-[0.2em] uppercase opacity-80">
                {kind} pack
              </span>
            </span>
          </div>
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0f2240] via-[#0f2240]/20 to-transparent"
        />
        <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between gap-2">
          <span className="rounded-full bg-brand-secondary/95 px-2.5 py-1 text-[0.625rem] font-bold tracking-[0.14em] text-brand-primary uppercase tabular shadow-sm">
            {lane}
          </span>
          <span className="tabular font-display text-2xl text-brand-secondary drop-shadow-sm">{price}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 pt-3">
        <div>
          <h3 className="font-display text-xl leading-tight text-brand-secondary sm:text-[1.35rem]">{dish.name}</h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-brand-secondary/68">{dishMenuBlurb(dish)}</p>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-secondary/10 px-2.5 py-1 text-xs font-semibold text-brand-secondary/85 ring-1 ring-brand-secondary/15">
            <Users className="size-3.5 opacity-80" aria-hidden />
            {servesLabel(dish.name)}
          </span>
          <span className="text-xs font-semibold tracking-wide text-brand-secondary/50 uppercase">{kind} size</span>
        </div>

        {canOrder ? (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-secondary text-[0.875rem] font-semibold text-brand-primary transition hover:bg-brand-secondary/92 active:scale-[0.99]"
          >
            <Plus className="size-4" aria-hidden />
            Add to order
          </button>
        ) : (
          <span className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand-secondary/8 text-sm font-medium text-brand-secondary/55 ring-1 ring-brand-secondary/12">
            {dish.available ? "Online ordering paused" : "Sold out"}
          </span>
        )}
      </div>
    </article>
  )
}

function PackRibbon({ kind }: { kind: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-3 -left-9 z-10 w-32 rotate-[-42deg] py-1 text-center text-[0.5625rem] font-bold tracking-[0.22em] uppercase shadow-md",
        kind === "Jumbo" ? "bg-brand-secondary text-brand-primary" : "bg-white/95 text-brand-primary",
      )}
    >
      {kind}
    </div>
  )
}

/** Share-size biryani packs — card grid on navy, separate from the plated specials carousel. */
export function Combos() {
  const { dishes, settings } = useStore()
  const { add } = useCart()
  const [laneFilter, setLaneFilter] = useState<LaneFilter>("All")

  const packs = useMemo(
    () => dishes.filter(isComboPack).sort((a, b) => a.priceCents - b.priceCents || a.position - b.position),
    [dishes],
  )

  const lanesPresent = useMemo(() => {
    const set = new Set(packs.map((p) => packLane(p)))
    return LANES.filter((l) => l === "All" || set.has(l))
  }, [packs])

  const visible = useMemo(
    () => (laneFilter === "All" ? packs : packs.filter((p) => packLane(p) === laneFilter)),
    [laneFilter, packs],
  )

  const fmt = (cents: number) => formatPrice(cents, settings.currency, settings.locale)

  return (
    <section
      id="combos"
      className="relative scroll-mt-16 overflow-x-clip bg-brand-primary text-brand-secondary"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-12deg, transparent, transparent 14px, rgb(226 196 120 / 0.06) 14px, rgb(226 196 120 / 0.06) 15px)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-brand-secondary/8 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1440px] px-4 py-14 sm:px-8 lg:px-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)] lg:gap-14 xl:grid-cols-[minmax(0,22rem)_1fr]">
          <header className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-[0.6875rem] font-bold tracking-[0.24em] text-brand-secondary/50 uppercase">
              Take home · Share
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.25rem,6vw,3.25rem)] leading-[0.95] font-[420] tracking-[-0.02em] text-brand-secondary">
              Ismail Combos
            </h2>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-brand-secondary/72">
              Same dum biryani you get at the counter — packed for the table at home. Pick a lane and a size; we cook to
              order.
            </p>
            <p className="mt-6 hidden text-sm text-brand-secondary/55 lg:block">
              <span className="font-semibold text-brand-secondary/80">Family</span> — weeknight for four.{" "}
              <span className="font-semibold text-brand-secondary/80">Jumbo</span> — gatherings and celebrations.
            </p>
            {lanesPresent.length > 2 ? (
              <div
                role="tablist"
                aria-label="Filter combos by protein"
                className="mt-8 flex flex-wrap gap-2"
              >
                {lanesPresent.map((lane) => (
                  <button
                    key={lane}
                    type="button"
                    role="tab"
                    aria-selected={laneFilter === lane}
                    onClick={() => setLaneFilter(lane)}
                    className={cn(
                      "rounded-full px-4 py-2 text-[0.8125rem] font-semibold tracking-wide transition",
                      laneFilter === lane
                        ? "bg-brand-secondary text-brand-primary shadow-[0_8px_24px_-12px_rgb(0_0_0_/_0.45)]"
                        : "bg-brand-secondary/10 text-brand-secondary/75 ring-1 ring-brand-secondary/18 hover:bg-brand-secondary/16",
                    )}
                  >
                    {lane}
                  </button>
                ))}
              </div>
            ) : null}
          </header>

          <div>
            {visible.length ? (
              <ul className="grid gap-4 sm:grid-cols-2">
                {visible.map((dish) => (
                  <li key={dish.id}>
                    <PackCard
                      dish={dish}
                      price={fmt(dish.priceCents)}
                      orderingEnabled={settings.orderingEnabled}
                      onAdd={() => add(dish)}
                    />
                  </li>
                ))}
              </ul>
            ) : packs.length ? (
              <p className="text-brand-secondary/65">No {laneFilter.toLowerCase()} packs on the menu right now.</p>
            ) : (
              <p className="text-brand-secondary/65">
                Combo packs are off the menu right now.{" "}
                <a href={SITE_PATHS.menu} className="font-semibold text-brand-secondary underline underline-offset-4">
                  Browse the full menu
                </a>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}