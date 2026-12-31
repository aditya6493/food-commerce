import type { Category, Dish } from "./types"

/** Indian-menu lanes: which printed menu section a category belongs to. */
export type MenuStream = "veg" | "egg" | "non-veg"
export type MenuStreamFilter = MenuStream | "all"

export const MENU_STREAMS: MenuStream[] = ["veg", "egg", "non-veg"]
export const MENU_STREAM_FILTERS: MenuStreamFilter[] = ["all", ...MENU_STREAMS]

export const MENU_STREAM_LABELS: Record<MenuStream, string> = {
  veg: "Veg",
  egg: "Egg",
  "non-veg": "Non-Veg",
}

export const MENU_STREAM_FILTER_LABELS: Record<MenuStreamFilter, string> = {
  all: "All",
  ...MENU_STREAM_LABELS,
}

/** Veg / egg / non-veg lane for a single dish (category first, then name & dietary). */
export function dishMenuStream(
  dish: Pick<Dish, "categoryId" | "name" | "dietary">,
  categories: Pick<Category, "id" | "note">[],
): MenuStream {
  const cat = dish.categoryId != null ? categories.find((c) => c.id === dish.categoryId) : undefined
  if (cat) return categoryMenuStream(cat)
  if (dish.dietary.includes("vegetarian") || dish.dietary.includes("vegan")) return "veg"
  if (/\begg\b/i.test(dish.name)) return "egg"
  return "non-veg"
}

export function categoryMenuStream(category: Pick<Category, "note" | "id">): MenuStream {
  const note = category.note.trim().toLowerCase()
  if (note.includes("non-veg") || note.includes("half & full")) return "non-veg"
  if (note.includes("egg menu")) return "egg"
  if (note.includes("veg menu")) return "veg"

  const id = category.id.toLowerCase()
  if (id.endsWith("-egg") || id.includes("-egg-")) return "egg"
  if (id.endsWith("-veg") || id.includes("-veg-")) return "veg"
  if (id.endsWith("-nonveg") || id.includes("nonveg")) return "non-veg"
  if (id.includes("egg")) return "egg"
  if (id.includes("nonveg") || id.includes("non-veg")) return "non-veg"
  if (id.includes("veg")) return "veg"
  return "non-veg"
}

/** Shorter tab labels when a single menu lane is selected. */
export function categoryTabLabel(name: string, stream: MenuStream): string {
  if (stream === "veg") {
    return name.replace(/\s*\(Veg\)\s*/gi, " ").replace(/\s+—\s+Tandoori Veg$/i, " — Tandoori").replace(/\s{2,}/g, " ").trim()
  }
  if (stream === "egg") {
    return name.replace(/\s*\(Egg\)\s*/gi, " ").replace(/\s{2,}/g, " ").trim()
  }
  return name
}