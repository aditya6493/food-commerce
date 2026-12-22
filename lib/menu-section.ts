import {
  MENU_STREAM_LABELS,
  categoryMenuStream,
  categoryTabLabel,
  type MenuStream,
  type MenuStreamFilter,
} from "./menu-stream"
import { menuSectionImage } from "./menu-section-images"
import type { Category, Dish } from "./types"

/** Customer-facing menu tabs (simple names, many kitchen categories roll up here). */
export type MenuSectionKey =
  | "biryani"
  | "soups"
  | "starters"
  | "tandoori"
  | "curries"
  | "bread"
  | "chinese"
  | "sides"
  | "more"

export const MENU_SECTION_ORDER: MenuSectionKey[] = [
  "biryani",
  "soups",
  "starters",
  "tandoori",
  "curries",
  "bread",
  "chinese",
  "sides",
  "more",
]

export const MENU_SECTION_LABELS: Record<MenuSectionKey, string> = {
  biryani: "Biryanis",
  soups: "Soups",
  starters: "Starters",
  tandoori: "Tandoori",
  curries: "Curries",
  bread: "Breads",
  chinese: "Noodles & rice",
  sides: "Rice & sides",
  more: "More",
}

/** Shorter sidebar labels on narrow screens (avoids awkward wraps). */
export const MENU_SECTION_NAV_SHORT: Partial<Record<MenuSectionKey, string>> = {
  chinese: "Noodles",
  sides: "Sides",
  starters: "Starters",
  tandoori: "Tandoori",
}

export const MENU_SECTION_NOTES: Partial<Record<MenuSectionKey, string>> = {
  soups: "Comfort bowls to start",
  biryani: "Slow-cooked dum style",
  starters: "Small plates & tandoori bites",
  tandoori: "Half and full portions",
  chinese: "Noodles and fried rice",
}

export type MenuSubsection = {
  name: string
  dishes: Dish[]
}

export type MenuGroup = {
  id: MenuSectionKey
  name: string
  note: string
  imageUrl: string
  imageAlt: string
  subsections: MenuSubsection[]
}

export function categoryMenuSection(category: Pick<Category, "id" | "name">): MenuSectionKey {
  const id = category.id.toLowerCase()
  const name = category.name.toLowerCase()

  if (id.includes("biryani") || name.includes("biryani")) return "biryani"
  if (id.includes("soup") || name.includes("soup")) return "soups"
  if (id.includes("starter") || id.includes("tandoori-veg") || name.includes("starter")) return "starters"
  if (id.includes("tandoori") || name.includes("tandoori")) return "tandoori"
  if (
    id.includes("curries") ||
    id.includes("curry") ||
    name.includes("curries") ||
    name.includes("seafood —")
  ) {
    return "curries"
  }
  if (id.includes("bread") || name.includes("bread")) return "bread"
  if (
    id.includes("noodles") ||
    id.includes("rice-veg") ||
    id.includes("rice-nonveg") ||
    id.includes("rice-egg") ||
    name.includes("noodles") ||
    name.includes("chinese rice")
  ) {
    return "chinese"
  }
  if (id.includes("rice-accompaniments") || name.includes("accompaniments")) return "sides"
  return "more"
}

function subsectionLabel(category: Category, stream: MenuStreamFilter, severalInBucket: boolean): string {
  if (stream === "all") {
    const lane = categoryMenuStream(category)
    return `${MENU_STREAM_LABELS[lane]} · ${categoryTabLabel(category.name, lane)}`
  }
  return severalInBucket ? categoryTabLabel(category.name, stream) : ""
}

/** Build scroll sections for one menu lane, or the full menu when stream is `all`. */
export function buildMenuGroups(categories: Category[], dishes: Dish[], stream: MenuStreamFilter): MenuGroup[] {
  const laneCategories =
    stream === "all"
      ? [...categories].sort((a, b) => a.position - b.position)
      : categories.filter((c) => categoryMenuStream(c) === stream).sort((a, b) => a.position - b.position)

  const buckets = new Map<MenuSectionKey, Category[]>()
  for (const c of laneCategories) {
    const key = categoryMenuSection(c)
    const list = buckets.get(key) ?? []
    list.push(c)
    buckets.set(key, list)
  }

  const groups: MenuGroup[] = []
  for (const key of MENU_SECTION_ORDER) {
    const cats = buckets.get(key)
    if (!cats?.length) continue

    const subsections: MenuSubsection[] = cats
      .map((c) => {
        const sectionDishes = dishes
          .filter((d) => d.categoryId === c.id)
          .sort((a, b) => a.position - b.position)
        return {
          name: subsectionLabel(c, stream, cats.length > 1),
          dishes: sectionDishes,
        }
      })
      .filter((s) => s.dishes.length)

    if (!subsections.length) continue

    const noteFromCats = cats.find((c) => c.note && !/^(veg|egg|non-veg) menu$/i.test(c.note))?.note
    const sectionDishes = subsections.flatMap((s) => s.dishes)
    const cover = menuSectionImage(key, sectionDishes)
    groups.push({
      id: key,
      name: MENU_SECTION_LABELS[key],
      note: MENU_SECTION_NOTES[key] ?? noteFromCats ?? "",
      imageUrl: cover.url,
      imageAlt: cover.alt,
      subsections,
    })
  }

  return groups
}