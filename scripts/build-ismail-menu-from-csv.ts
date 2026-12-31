/**
 * Regenerate lib/ismail-menu.ts from the POS export CSV.
 *
 *   npx tsx scripts/build-ismail-menu-from-csv.ts [path-to.csv]
 *
 * Default path: data/menu/import_items_template.csv
 */

import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { buildMenuFromPosRows, parsePosMenuCsv } from "../lib/pos-menu-import"

const defaultCsv = resolve(process.cwd(), "data/menu/import_items_template.csv")
const csvPath = process.argv[2] ? resolve(process.argv[2]) : defaultCsv
const outPath = resolve(process.cwd(), "lib/ismail-menu.ts")

const csv = readFileSync(csvPath, "utf8")
const rows = parsePosMenuCsv(csv)
const { categories, dishes } = buildMenuFromPosRows(rows)

type DishRow = { name: string; priceInr: number; description: string; showcase?: boolean }

function groupDishesByCategory() {
  const byCat = new Map<string, DishRow[]>()
  for (const d of dishes) {
    const list = byCat.get(d.categoryId!) ?? []
    list.push({
      name: d.name,
      priceInr: d.priceCents / 100,
      description: d.description,
      showcase: d.inShowcase,
    })
    byCat.set(d.categoryId!, list)
  }
  return byCat
}

function esc(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ")
}

const byCat = groupDishesByCategory()
const dishBlocks: string[] = []

for (const cat of categories) {
  const list = byCat.get(cat.id) ?? []
  if (!list.length) continue
  const lines: string[] = []
  for (const d of list) {
    const opts: string[] = []
    if (cat.note === "Veg menu") opts.push("dietary: veg")
    if (d.showcase) opts.push("inShowcase: true")
    if (d.description) opts.push(`description: "${esc(d.description)}"`)
    const optsStr = opts.length ? `, { ${opts.join(", ")} }` : ""
    lines.push(`    dish("${cat.id}", "${esc(d.name)}", ${d.priceInr}${optsStr}),`)
  }
  dishBlocks.push(lines.join("\n"))
}

const file = `import { HERO_BIRYANI_ALT, HERO_BIRYANI_IMAGE } from "./dish-images"
import type { Category, Dish, Allergen, DietaryTag } from "./types"

/** Generated from POS CSV — run scripts/build-ismail-menu-from-csv.ts to refresh. */

const r = (rupees: number) => rupees * 100

const ACCENTS = ${JSON.stringify(
  [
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
  ],
  null,
  2,
)}

let accentIdx = 0
let position = 0

function slug(part: string) {
  return part
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\\//g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

type DishOpts = {
  tagline?: string
  description?: string
  imageUrl?: string | null
  dietary?: DietaryTag[]
  allergens?: Allergen[]
  featured?: boolean
  inShowcase?: boolean
  available?: boolean
}

const veg = ["vegetarian"] as DietaryTag[]

function dish(categoryId: string, name: string, priceInr: number, extra: DishOpts = {}): Dish {
  const accent = ACCENTS[accentIdx++ % ACCENTS.length]
  const pos = position++
  const imageUrl =
    extra.inShowcase && name.toLowerCase().includes("chicken") && name.toLowerCase().includes("biryani")
      ? HERO_BIRYANI_IMAGE
      : (extra.imageUrl ?? null)
  const imageAlt =
    extra.inShowcase && imageUrl === HERO_BIRYANI_IMAGE ? HERO_BIRYANI_ALT : name
  return {
    id: \`dish-\${slug(categoryId)}-\${slug(name)}\`,
    categoryId,
    name,
    tagline: extra.tagline ?? "",
    description: extra.description ?? "",
    priceCents: r(priceInr),
    imageUrl,
    imageAlt,
    ingredients: [],
    allergens: extra.allergens ?? [],
    dietary: extra.dietary ?? [],
    accent,
    available: extra.available ?? true,
    featured: extra.featured ?? false,
    inShowcase: extra.inShowcase ?? false,
    position: pos,
  }
}

export const ismailCategories: Category[] = ${JSON.stringify(categories, null, 2)}

export function buildIsmailMenuDishes(): Dish[] {
  accentIdx = 0
  position = 0
  return [
${dishBlocks.join("\n\n")}
  ]
}

export const ismailDishes = buildIsmailMenuDishes()
`

writeFileSync(outPath, file)
console.log(`Wrote ${categories.length} categories, ${dishes.length} dishes → ${outPath}`)