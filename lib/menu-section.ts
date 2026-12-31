import {
  MENU_STREAM_LABELS,
  categoryMenuStream,
  categoryTabLabel,
  type MenuStream,
  type MenuStreamFilter,
} from "./menu-stream"
import { menuSectionImage, type MenuCoverKey } from "./menu-section-images"
import {
  POS_MENU_CATEGORY_ORDER,
  categoryPosMenuGroup,
  isCurrentPosMenuSchema,
  posMenuGroupId,
  type PosMenuCategory,
} from "./pos-menu-import"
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
  id: string
  name: string
  note: string
  imageUrl: string
  imageAlt: string
  subsections: MenuSubsection[]
}

const POS_MENU_NOTES: Partial<Record<PosMenuCategory, string>> = {
  Biryanis: "Slow-cooked dum style",
  Soups: "Comfort bowls to start",
  "Veg Starters": "Vegetarian small plates",
  "Egg Starters": "Egg appetisers",
  "Non-Veg Starters": "Chicken, mutton & seafood starters",
  "Veg Tandoor": "From the clay oven",
  "Non-Veg Tandoor": "Half and full portions",
  "Indian Veg Curries": "Gravies with rice or bread",
  "Non-Veg Curries": "Mutton, chicken & seafood curries",
  "Chinese Rice & Noodles": "Indo-Chinese favourites",
  "Roti & Naans": "Fresh bread from the tandoor",
  "Lucknowi Special Kebabs": "Signature kebab preparations",
  Desserts: "Sweet finishes",
  Softdrinks: "Chilled beverages",
}

function posMenuCoverKey(posName: PosMenuCategory): MenuCoverKey {
  if (posName === "Biryanis") return "biryani"
  if (posName === "Soups") return "soups"
  if (posName.includes("Starter") || posName === "Shawarma") return "starters"
  if (posName.includes("Tandoor") || posName === "Grill Chicken" || posName === "Lucknowi Special Kebabs") {
    return "tandoori"
  }
  if (posName.includes("Curri")) return "curries"
  if (posName === "Roti & Naans") return "bread"
  if (posName === "Chinese Rice & Noodles") return "chinese"
  return "more"
}

export function categoryMenuSection(category: Pick<Category, "id" | "name">): MenuSectionKey {
  const id = category.id.toLowerCase()
  const name = category.name.toLowerCase()

  if (id.includes("biryani") || name.includes("biryani")) return "biryani"
  if (id.includes("soup") || name.includes("soup")) return "soups"
  if (id.includes("starter") || name.includes("starter") || name.includes("shawarma")) return "starters"
  if (
    id.includes("tandoor") ||
    name.includes("tandoor") ||
    name.includes("kebab") ||
    name.includes("lucknowi") ||
    name.includes("grill chicken")
  ) {
    return "tandoori"
  }
  if (id.includes("curri") || name.includes("curri")) return "curries"
  if (id.includes("roti") || id.includes("naan") || name.includes("roti") || name.includes("naan")) return "bread"
  if (
    id.includes("chinese") ||
    id.includes("noodles") ||
    name.includes("noodles") ||
    name.includes("chinese rice") ||
    name.includes("rice & noodles")
  ) {
    return "chinese"
  }
  if (id.includes("rice-accompaniments") || name.includes("accompaniments")) return "sides"
  if (id.includes("softdrink") || name.includes("softdrink") || name.includes("soft drink")) return "more"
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

  const buckets = new Map<PosMenuCategory, Category[]>()
  for (const c of laneCategories) {
    const key = categoryPosMenuGroup(c)
    const list = buckets.get(key) ?? []
    list.push(c)
    buckets.set(key, list)
  }

  const groups: MenuGroup[] = []
  const showEmptyPlaceholders = stream === "all" && isCurrentPosMenuSchema(categories, dishes)
  for (const posName of POS_MENU_CATEGORY_ORDER) {
    const cats = buckets.get(posName) ?? []
    const showEmpty = showEmptyPlaceholders

    if (!cats.length && !showEmpty) continue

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

    if (!subsections.length && !showEmpty) continue

    const sectionDishes = subsections.flatMap((s) => s.dishes)
    const coverKey = posMenuCoverKey(posName)
    const cover = menuSectionImage(coverKey, sectionDishes)
    groups.push({
      id: posMenuGroupId(posName),
      name: posName,
      note: POS_MENU_NOTES[posName] ?? "",
      imageUrl: cover.url,
      imageAlt: cover.alt,
      subsections,
    })
  }

  return groups
}