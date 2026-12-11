import { describe, expect, it } from "vitest"
import { buildMenuGroups, categoryMenuSection } from "@/lib/menu-section"
import { ismailCategories, ismailDishes } from "@/lib/ismail-menu"

describe("categoryMenuSection", () => {
  it("rolls detailed categories into simple sections", () => {
    const byId = Object.fromEntries(ismailCategories.map((c) => [c.id, categoryMenuSection(c)]))
    expect(byId["cat-veg-biryani"]).toBe("biryani")
    expect(byId["cat-biryani-chicken"]).toBe("biryani")
    expect(byId["cat-starters-chicken"]).toBe("starters")
    expect(byId["cat-tandoori-veg"]).toBe("starters")
    expect(byId["cat-tandoori-chicken"]).toBe("tandoori")
    expect(byId["cat-noodles-veg"]).toBe("chinese")
    expect(byId["cat-rice-veg"]).toBe("chinese")
    expect(byId["cat-rice-accompaniments"]).toBe("sides")
  })
})

describe("buildMenuGroups", () => {
  it("shows fewer tabs for veg than raw categories", () => {
    const groups = buildMenuGroups(ismailCategories, ismailDishes, "veg")
    expect(groups.length).toBeLessThan(7)
    expect(groups[0]?.id).toBe("biryani")
    expect(groups.map((g) => g.name)).toContain("Biryanis")
    expect(groups.map((g) => g.name)).not.toContain("Indian Bread")
  })

  it("merges chicken, mutton and seafood biryani under one tab for non-veg", () => {
    const groups = buildMenuGroups(ismailCategories, ismailDishes, "non-veg")
    const biryani = groups.find((g) => g.id === "biryani")
    expect(biryani?.subsections.length).toBeGreaterThan(1)
  })

  it("includes every lane when filter is all", () => {
    const groups = buildMenuGroups(ismailCategories, ismailDishes, "all")
    const biryani = groups.find((g) => g.id === "biryani")
    expect(biryani?.subsections.some((s) => s.name.startsWith("Veg ·"))).toBe(true)
    expect(biryani?.subsections.some((s) => s.name.startsWith("Non-Veg ·"))).toBe(true)
  })
})