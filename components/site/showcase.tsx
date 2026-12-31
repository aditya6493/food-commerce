"use client"

import Link from "next/link"
import { useMemo } from "react"
import { Plus } from "lucide-react"
import { DishOrbitCarousel, type OrbitDish } from "@/components/ui/dish-orbit-carousel"
import { useStore } from "@/components/providers/store-provider"
import { useCart } from "@/components/providers/cart-provider"
import { formatPrice } from "@/lib/money"
import { dishPath, SITE_PATHS, SITE_SHOW_DISH_PLUS_ICON } from "@/lib/site-links"
import { ALLERGEN_LABELS, DIETARY_LABELS } from "@/lib/labels"
import type { Dish } from "@/lib/types"

const SHOWCASE_BIRYANI_LIMIT = 5

/** Connects the presentational carousel to the menu, cart and dish details. */
export function Showcase() {
  const { categories, dishes, settings } = useStore()
  const { add } = useCart()
  const picked = useMemo(() => {
    const biryaniCategoryIds = new Set(
      categories.filter((c) => /biryani/i.test(c.name)).map((c) => c.id),
    )
    const isBiryani = (d: Dish) => d.categoryId != null && biryaniCategoryIds.has(d.categoryId)
    const rank = (d: Dish) => (d.featured ? 0 : d.inShowcase ? 1 : 2)

    return dishes
      .filter((d) => isBiryani(d) && d.available)
      .sort((a, b) => rank(a) - rank(b) || a.position - b.position)
      .slice(0, SHOWCASE_BIRYANI_LIMIT)
  }, [categories, dishes])

  const items: OrbitDish[] = useMemo(
    () =>
      picked.map((d) => ({
        id: d.id,
        title: d.name,
        tagline: d.tagline,
        image: d.imageUrl,
        imageAlt: d.imageAlt,
        accent: d.accent,
        ring: d.ingredients,
      })),
    [picked],
  )

  if (!items.length) return null
  // Remount when the line-up changes (dashboard edits) so the stage starts clean.
  const key = picked.map((d) => d.id).join("|")

  return (
    <div id="plates" className="scroll-mt-16">
      <DishOrbitCarousel
        key={key}
        dishes={items}
        sectionTitle="Ismail Specials"
        sectionOverline="On the pass · Biryani"
        sectionDescription="Signature dum biryanis from our kitchen — slow-cooked, one plate at a time. Swipe through tonight's picks."
        skipTo={SITE_PATHS.menu}
        renderDetails={(item) => {
          const d = picked.find((x) => x.id === item.id)!
          return (
            <div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="tabular font-display text-3xl text-ink lg:text-4xl">
                  {formatPrice(d.priceCents, settings.currency, settings.locale)}
                </span>
                {d.dietary.length ? (
                  <ul className="flex flex-wrap gap-1.5" aria-label="Dietary">
                    {d.dietary.map((t) => (
                      <li
                        key={t}
                        className="rounded-full bg-white/70 px-2.5 py-1 text-xs font-medium text-ink ring-1 ring-ink/12"
                      >
                        {DIETARY_LABELS[t].label}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              <p className="mt-3 text-sm text-ink-soft">
                {d.allergens.length
                  ? `Contains ${d.allergens.map((a) => ALLERGEN_LABELS[a].toLowerCase()).join(", ")}`
                  : "No major allergens"}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {d.available && settings.orderingEnabled ? (
                  <button
                    type="button"
                    onClick={() => add(d)}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[0.9375rem] font-medium text-paper transition hover:bg-ink/85"
                  >
                    {SITE_SHOW_DISH_PLUS_ICON ? <Plus className="size-4" /> : null}
                    Add to order
                  </button>
                ) : (
                  <span className="inline-flex h-12 items-center rounded-full bg-white/65 px-5 text-[0.9375rem] font-medium text-ink-soft ring-1 ring-ink/12">
                    {d.available ? "Online ordering paused" : "Sold out tonight"}
                  </span>
                )}
                <Link
                  href={dishPath(d.id)}
                  scroll={false}
                  className="inline-flex h-12 items-center rounded-full px-5 text-[0.9375rem] font-medium text-ink ring-1 ring-ink/20 transition hover:bg-ink/5"
                >
                  Ingredients & allergens
                </Link>
              </div>
            </div>
          )
        }}
      />
    </div>
  )
}
