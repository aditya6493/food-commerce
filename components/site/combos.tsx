"use client"

import { useMemo, useState, type CSSProperties } from "react"
import { ArrowLeft, ArrowRight, Plus } from "lucide-react"
import { DishPlateStage } from "@/components/site/dish-plate-stage"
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

function ComboDisc({
  label,
  hint,
  className,
}: {
  label: string
  hint: string
  className?: string
}) {
  return (
    <div className={cn("pointer-events-none absolute aspect-square", className)} aria-hidden>
      <div className="grid size-full place-items-center rounded-full bg-brand-primary px-2 text-center text-brand-secondary shadow-[0_18px_40px_-22px_rgb(19_41_75_/_0.55)] ring-[7px] ring-white">
        <span>
          <span className="block font-display text-[clamp(1.05rem,2.2vw,1.45rem)] leading-none italic">{label}</span>
          <span className="mt-1 block text-[0.5625rem] font-bold tracking-[0.16em] uppercase opacity-65">{hint}</span>
        </span>
      </div>
    </div>
  )
}

export function Combos() {
  const { dishes, settings } = useStore()
  const { add } = useCart()
  const [index, setIndex] = useState(0)
  const packs = useMemo(
    () => dishes.filter(isComboPack).sort((a, b) => a.priceCents - b.priceCents || a.position - b.position),
    [dishes],
  )
  const fmt = (cents: number) => formatPrice(cents, settings.currency, settings.locale)
  const n = packs.length
  const current = n ? Math.min(index, n - 1) : 0
  const dish = packs[current]

  const go = (next: number) => {
    if (!n) return
    setIndex(Math.max(0, Math.min(n - 1, next)))
  }

  return (
    <section
      id="combos"
      className="section-cream relative scroll-mt-16 overflow-x-clip"
      style={{ "--tint": dish?.accent ?? "#e8967a" } as CSSProperties}
    >
      <div aria-hidden className="showcase-wash pointer-events-none absolute inset-0 transition-[background] duration-700" />
      <h2 className="sr-only">Ismail Combos</h2>

      <div className="relative mx-auto grid max-w-[1440px] items-center gap-y-6 px-4 pt-14 pb-6 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-x-8 lg:px-12 lg:pt-16 lg:pb-8">
        {dish ? (
          <>
            <div className="order-2 min-w-0 lg:order-1">
              <div className="mb-5 flex items-center gap-4">
                <span className="eyebrow text-ink-soft">Ismail Combos</span>
                <span aria-hidden className="h-px w-10 bg-ink/25" />
                <span className="eyebrow tabular text-ink">
                  {String(current + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                </span>
              </div>

              <p className="text-sm font-semibold tracking-[0.14em] text-ink-soft uppercase">
                {packLane(dish)} <span aria-hidden>+</span> {packKind(dish.name)} pack
              </p>
              <h3 className="mt-3 font-display text-[clamp(2.4rem,8vw,3.4rem)] leading-[0.95] font-[420] tracking-[-0.02em] text-balance text-ink lg:text-[clamp(3rem,4.6vw,4.75rem)]">
                {dish.name}
              </h3>
              <p className="mt-4 max-w-md text-base text-ink-soft sm:text-lg">{dishMenuBlurb(dish)}</p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <span className="tabular font-display text-4xl text-ink lg:text-5xl">{fmt(dish.priceCents)}</span>
                {dish.available && settings.orderingEnabled ? (
                  <button
                    type="button"
                    onClick={() => add(dish)}
                    aria-label={`Add ${dish.name} to order`}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[0.9375rem] font-medium text-paper transition hover:bg-ink/85"
                  >
                    <Plus className="size-4" />
                    Add to order
                  </button>
                ) : (
                  <span className="inline-flex h-12 items-center rounded-full bg-white/70 px-5 text-[0.9375rem] font-medium text-ink-soft ring-1 ring-ink/12">
                    {dish.available ? "Online ordering paused" : "Sold out"}
                  </span>
                )}
              </div>
            </div>

            <div className="order-1 min-w-0 lg:order-2">
              <div
                role="group"
                aria-label={`${dish.name}, combo ${current + 1} of ${n}. Use the arrow keys to change combo.`}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") go(current + 1)
                  if (e.key === "ArrowLeft") go(current - 1)
                }}
                className="relative mx-auto w-[min(86vw,24rem)] py-4 focus-visible:outline-offset-8 sm:w-[min(58vw,28rem)] lg:w-full lg:max-w-[30rem]"
              >
                <DishPlateStage
                  key={dish.id}
                  imageUrl={dish.imageUrl}
                  imageAlt={dish.imageAlt || dish.name}
                  accent={dish.accent}
                  sizes="(min-width: 1024px) 30rem, 86vw"
                  ringTextClassName="fill-brand-primary/45"
                  className="motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-500"
                >
                  {!dish.imageUrl ? (
                    <div
                      className="pointer-events-none absolute inset-0 z-1 grid place-items-center rounded-full text-center text-brand-primary shadow-[inset_0_0_0_1px_rgb(19_41_75_/_0.08)]"
                      style={{ background: dish.accent }}
                    >
                      <span>
                        <span className="block font-display text-[clamp(2.4rem,6vw,3.6rem)] leading-none italic">
                          {packKind(dish.name)}
                        </span>
                        <span className="mt-2 block text-[0.6875rem] font-bold tracking-[0.18em] uppercase opacity-70">
                          {packLane(dish)} biryani
                        </span>
                      </span>
                    </div>
                  ) : null}
                  <ComboDisc
                    label={packLane(dish)}
                    hint="On the plate"
                    className="top-[2%] -right-[6%] z-2 w-[30%] sm:-right-[8%] sm:w-[28%]"
                  />
                  <ComboDisc
                    label={packKind(dish.name)}
                    hint="To share"
                    className="-bottom-[2%] -left-[8%] z-2 w-[36%] sm:-left-[10%]"
                  />
                  <span
                    aria-hidden
                    className="absolute top-[22%] right-[16%] z-3 grid size-9 place-items-center rounded-full bg-white font-display text-xl text-brand-primary shadow-md"
                  >
                    +
                  </span>
                  <span
                    aria-hidden
                    className="absolute bottom-[24%] left-[18%] z-3 grid size-9 place-items-center rounded-full bg-white font-display text-xl text-brand-primary shadow-md"
                  >
                    +
                  </span>
                </DishPlateStage>

                {n > 1 ? (
                  <div className="absolute inset-x-[-2%] bottom-[8%] flex justify-between">
                    <button
                      type="button"
                      onClick={() => go(current - 1)}
                      disabled={current === 0}
                      aria-label="Previous combo"
                      className="grid size-12 place-items-center rounded-full bg-paper text-ink shadow-md ring-1 ring-ink/10 transition disabled:opacity-0"
                    >
                      <ArrowLeft className="size-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => go(current + 1)}
                      disabled={current === n - 1}
                      aria-label="Next combo"
                      className="grid size-12 place-items-center rounded-full bg-paper text-ink shadow-md ring-1 ring-ink/10 transition disabled:opacity-0"
                    >
                      <ArrowRight className="size-5" />
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </>
        ) : (
          <p className="text-ink-soft lg:col-span-2">
            Combo packs are off the menu right now.{" "}
            <a href={SITE_PATHS.menu} className="font-semibold text-ink underline underline-offset-4">
              Browse the full menu
            </a>
          </p>
        )}
      </div>

      {n > 1 ? (
        <div className="relative mx-auto max-w-[1440px] px-4 pb-14 sm:px-8 lg:px-12">
          <div
            role="tablist"
            aria-label="Choose a combo"
            className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 py-1"
          >
            {packs.map((pack, i) => (
              <button
                key={pack.id}
                type="button"
                role="tab"
                aria-selected={i === current}
                onClick={() => go(i)}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-full py-1.5 pr-4 pl-1.5 text-left transition-colors",
                  i === current ? "bg-ink text-paper" : "text-ink hover:bg-ink/5",
                )}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-paper text-[0.625rem] font-bold tracking-wide text-ink uppercase ring-1 ring-ink/10">
                  {packLane(pack).slice(0, 3)}
                </span>
                <span className="max-w-[11rem] truncate text-[0.8125rem] font-medium">{pack.name}</span>
              </button>
            ))}
          </div>
          <div aria-hidden className="mt-3 h-px w-full bg-ink/12">
            <div
              className="h-px bg-ink transition-[width] duration-700 ease-out"
              style={{ width: `${((current + 1) / n) * 100}%` }}
            />
          </div>
        </div>
      ) : null}

      {dish ? (
        <p className="sr-only" aria-live="polite">
          {`Showing ${dish.name}, ${current + 1} of ${n}`}
        </p>
      ) : null}
    </section>
  )
}
