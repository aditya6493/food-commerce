import type { Category, DietaryTag, Dish } from "./types"

/** Same order as the POS / Google Sheet Category column (16 groups). */
export const POS_MENU_CATEGORY_ORDER = [
  "Soups",
  "Veg Starters",
  "Egg Starters",
  "Non-Veg Starters",
  "Veg Tandoor",
  "Non-Veg Tandoor",
  "Lucknowi Special Kebabs",
  "Indian Veg Curries",
  "Egg Curries",
  "Non-Veg Curries",
  "Chinese Rice & Noodles",
  "Roti & Naans",
  "Biryanis",
  "Grill Chicken",
  "Shawarma",
  "Desserts",
  "Softdrinks",
] as const

export type PosMenuCategory = (typeof POS_MENU_CATEGORY_ORDER)[number]

const POS_MENU_SCHEMA_MARKERS = [
  "cat-biryanis-veg",
  "cat-soups-veg",
  "cat-veg-starters",
  "cat-desserts",
] as const

/** True when demo/local data matches the current POS CSV menu. */
export function isCurrentPosMenuSchema(
  categories: Pick<Category, "id">[],
  dishes?: { categoryId: string | null }[],
): boolean {
  const ids = new Set(categories.map((c) => c.id))
  if (!POS_MENU_SCHEMA_MARKERS.every((id) => ids.has(id))) return false
  if (dishes && dishes.length < 300) return false
  return true
}

/** Maps each admin category to its POS / sheet category name. */
export function categoryPosMenuGroup(category: Pick<Category, "id" | "name">): PosMenuCategory {
  const id = category.id.toLowerCase()
  const name = category.name.toLowerCase()

  if (id.startsWith("cat-biryanis") || id.includes("biryani")) return "Biryanis"
  if (id.startsWith("cat-soups") || name.includes("soup")) return "Soups"
  if (id === "cat-desserts" || name.includes("dessert")) return "Desserts"
  if (id === "cat-veg-starters" || name === "veg starters") return "Veg Starters"
  if (id === "cat-egg-starters" || (name.includes("egg") && name.includes("starter"))) return "Egg Starters"
  if (
    id === "cat-non-veg-starters" ||
    id.includes("starters-chicken") ||
    id.includes("starters-prawns") ||
    id.includes("starters-mutton")
  ) {
    return "Non-Veg Starters"
  }
  if (id === "cat-veg-tandoor" || id === "cat-tandoori-veg") return "Veg Tandoor"
  if (id === "cat-non-veg-tandoor" || id.includes("tandoori-chicken") || id === "cat-tandoori-chicken-other") {
    return "Non-Veg Tandoor"
  }
  if (id.startsWith("cat-grill-chicken") || name.includes("grill chicken")) return "Grill Chicken"
  if (id.startsWith("cat-shawarma") || name.includes("shawarma")) return "Shawarma"
  if (id === "cat-indian-veg-curries" || id === "cat-curries-veg") return "Indian Veg Curries"
  if (id === "cat-egg-curries") return "Egg Curries"
  if (id === "cat-non-veg-curries" || id.includes("curries-mutton") || id.includes("seafood-curries")) {
    return "Non-Veg Curries"
  }
  if (
    id.startsWith("cat-chinese-rice-and-noodles") ||
    id.includes("noodles") ||
    id.includes("rice-nonveg") ||
    id.includes("rice-veg") ||
    id.includes("rice-egg") ||
    id === "cat-rice-accompaniments"
  ) {
    return "Chinese Rice & Noodles"
  }
  if (id.startsWith("cat-roti-and-naans") || id === "cat-indian-bread") return "Roti & Naans"
  if (id === "cat-lucknowi-special-kebabs") return "Lucknowi Special Kebabs"
  if (id === "cat-softdrinks" || name.includes("softdrink") || name.includes("soft drink")) return "Softdrinks"

  if (name.includes("biryani")) return "Biryanis"
  if (name.includes("starter")) return name.includes("egg") ? "Egg Starters" : name.includes("veg") ? "Veg Starters" : "Non-Veg Starters"
  if (name.includes("tandoor") || name.includes("kebab")) return name.includes("veg") ? "Veg Tandoor" : "Non-Veg Tandoor"
  if (name.includes("curri")) return name.includes("veg") ? "Indian Veg Curries" : name.includes("egg") ? "Egg Curries" : "Non-Veg Curries"
  if (name.includes("noodle") || name.includes("chinese rice")) return "Chinese Rice & Noodles"
  if (name.includes("roti") || name.includes("naan") || name.includes("bread")) return "Roti & Naans"

  return "Non-Veg Starters"
}

export function posMenuGroupId(posName: PosMenuCategory): string {
  return `pos-${slug(posName)}`
}

const SPLIT_BY_LANE = new Set([
  "Biryanis",
  "Soups",
  "Chinese Rice & Noodles",
  "Roti & Naans",
  "Grill Chicken",
  "Shawarma",
])

const ACCENTS = [
  "#e8967a",
  "#bcd38f",
  "#eba9b9",
  "#a9c2d3",
  "#ecc074",
  "#f1cf74",
  "#d3b493",
  "#b9c7a1",
  "#f2b98a",
  "#cdd79f",
  "#e6c77e",
  "#d99ba6",
]

export type PosMenuRow = {
  name: string
  onlineName: string
  description: string
  category: string
  priceInr: number
  rank: number
  lane: MenuLane
}

export type MenuLane = "veg" | "egg" | "non-veg"

export type ParsedPosMenu = {
  categories: Category[]
  dishes: Dish[]
}

function slug(part: string) {
  return part
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\//g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (c === '"') inQuotes = false
      else cell += c
    } else if (c === '"') inQuotes = true
    else if (c === ",") {
      row.push(cell)
      cell = ""
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++
      row.push(cell)
      cell = ""
      if (row.some((x) => x.trim())) rows.push(row)
      row = []
    } else cell += c
  }
  if (cell || row.length) {
    row.push(cell)
    if (row.some((x) => x.trim())) rows.push(row)
  }
  return rows
}

export function laneFromAttributes(raw: string): MenuLane {
  const a = raw.trim().toLowerCase()
  if (a === "egg") return "egg"
  if (a === "veg") return "veg"
  return "non-veg"
}

function laneNote(lane: MenuLane): string {
  if (lane === "veg") return "Veg menu"
  if (lane === "egg") return "Egg menu"
  return "Non-veg menu"
}

function categoryDisplayName(csvCategory: string, lane: MenuLane): string {
  if (!SPLIT_BY_LANE.has(csvCategory)) return csvCategory
  if (csvCategory === "Biryanis") {
    if (lane === "veg") return "Biryani (Veg)"
    if (lane === "egg") return "Egg Biryani"
    return "Biryani (Non-Veg)"
  }
  if (lane === "veg") return `${csvCategory} (Veg)`
  if (lane === "egg") return `${csvCategory} (Egg)`
  return `${csvCategory} (Non-Veg)`
}

function categoryId(csvCategory: string, lane: MenuLane): string {
  const base = slug(csvCategory)
  if (!SPLIT_BY_LANE.has(csvCategory)) return `cat-${base}`
  return `cat-${base}-${lane === "non-veg" ? "nonveg" : lane}`
}

function categoryKey(csvCategory: string, lane: MenuLane) {
  if (!SPLIT_BY_LANE.has(csvCategory)) return csvCategory
  return `${csvCategory}::${lane}`
}

export function parsePosMenuCsv(text: string): PosMenuRow[] {
  const table = parseCsv(text.trim())
  if (!table.length) return []
  const header = table[0]
  const idx = (name: string) => {
    const i = header.indexOf(name)
    if (i < 0) throw new Error(`CSV missing column: ${name}`)
    return i
  }

  const rows: PosMenuRow[] = []
  for (const line of table.slice(1)) {
    const category = line[idx("Category")]?.trim()
    const name = line[idx("Online_Name")]?.trim() || line[idx("Name")]?.trim()
    if (!category || !name) continue
    const price = Number.parseFloat(line[idx("Price")] || "0")
    const rank = Number.parseInt(line[idx("Rank")] || "0", 10) || rows.length + 1
    rows.push({
      name,
      onlineName: line[idx("Online_Name")]?.trim() || name,
      description: line[idx("Description")]?.trim() || "",
      category,
      priceInr: Number.isFinite(price) ? Math.round(price) : 0,
      rank,
      lane: laneFromAttributes(line[idx("Attributes")] || ""),
    })
  }
  return rows
}

export function buildMenuFromPosRows(rows: PosMenuRow[]): ParsedPosMenu {
  const categoryOrder: string[] = []
  const categoryMeta = new Map<string, { id: string; name: string; note: string; position: number }>()

  for (const row of rows) {
    const key = categoryKey(row.category, row.lane)
    if (categoryMeta.has(key)) continue
    const position = categoryOrder.length
    categoryOrder.push(key)
    categoryMeta.set(key, {
      id: categoryId(row.category, row.lane),
      name: categoryDisplayName(row.category, row.lane),
      note: laneNote(row.lane),
      position,
    })
  }

  const categories: Category[] = categoryOrder.map((key) => {
    const m = categoryMeta.get(key)!
    return { id: m.id, name: m.name, note: m.note, position: m.position }
  })

  const sorted = [...rows].sort((a, b) => a.rank - b.rank)
  let accentIdx = 0
  const dishes: Dish[] = sorted.map((row, index) => {
    const key = categoryKey(row.category, row.lane)
    const cat = categoryMeta.get(key)!
    const dietary: DietaryTag[] = row.lane === "veg" ? ["vegetarian"] : []
    const accent = ACCENTS[accentIdx++ % ACCENTS.length]
    const showcase =
      row.name === "Full Chicken Dum Biryani" ||
      row.name === "Full Chicken Biryani" ||
      row.name === "Veg Biryani"
    return {
      id: `dish-${slug(cat.id)}-${slug(row.name)}`,
      categoryId: cat.id,
      name: row.name,
      tagline: "",
      description: row.description,
      priceCents: row.priceInr * 100,
      imageUrl: null,
      imageAlt: row.name,
      ingredients: [],
      allergens: [],
      dietary,
      accent,
      available: true,
      featured: false,
      inShowcase: showcase,
      position: index,
    }
  })

  return { categories, dishes }
}

export function parsePosMenuCsvToStorefront(csvText: string): ParsedPosMenu {
  return buildMenuFromPosRows(parsePosMenuCsv(csvText))
}