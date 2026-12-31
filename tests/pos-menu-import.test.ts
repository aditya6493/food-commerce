import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { parsePosMenuCsvToStorefront } from "@/lib/pos-menu-import"

describe("parsePosMenuCsvToStorefront", () => {
  it("loads the bundled POS export with categories and unique dish ids", () => {
    const csv = readFileSync(resolve(process.cwd(), "data/menu/import_items_template.csv"), "utf8")
    const { categories, dishes } = parsePosMenuCsvToStorefront(csv)
    expect(categories.length).toBeGreaterThan(10)
    expect(dishes.length).toBe(326)
    const ids = new Set(dishes.map((d) => d.id))
    expect(ids.size).toBe(dishes.length)
    expect(categories.some((c) => c.name.includes("Biryani"))).toBe(true)
  })
})