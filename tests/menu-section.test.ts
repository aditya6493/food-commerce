import { describe, expect, it } from "vitest"
import { buildMenuGroups, categoryMenuSection } from "@/lib/menu-section"
import { categoryPosMenuGroup as posGroup } from "@/lib/pos-menu-import"
import { ismailCategories, ismailDishes } from "@/lib/ismail-menu"
import type { Dish } from "@/lib/types"

describe("categoryPosMenuGroup", () => {
  it("maps admin categories to POS sheet groups", () => {
    const groups = new Set(ismailCategories.map((c) => posGroup(c)))
    expect(groups.size).toBe(17)
    expect(groups.has("Biryanis")).toBe(true)
    expect(groups.has("Desserts")).toBe(true)
  })
})

describe("categoryMenuSection", () => {
  it("still rolls categories into legacy section keys where needed", () => {
    const byId = Object.fromEntries(ismailCategories.map((c) => [c.id, categoryMenuSection(c)]))
    expect(byId["cat-biryanis-veg"]).toBe("biryani")
    expect(byId["cat-veg-starters"]).toBe("starters")
  })
})

describe("buildMenuGroups", () => {
  it("shows all POS sheet categories on the full menu in display order", () => {
    const groups = buildMenuGroups(ismailCategories, ismailDishes, "all")
    expect(groups.length).toBe(17)
    expect(groups.map((g) => g.name)).toEqual([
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
    ])
  })

  it("hides lanes that have no dishes when a filter is selected", () => {
    const groups = buildMenuGroups(ismailCategories, ismailDishes, "egg")
    expect(groups.map((g) => g.name)).toContain("Egg Starters")
    expect(groups.map((g) => g.name)).not.toContain("Veg Tandoor")
  })

  it("skips empty POS groups when the catalog is not the full POS menu", () => {
    const legacyCategories = [
      { id: "cat-veg-starters", name: "Veg Starters", note: "Veg menu", position: 0 },
    ]
    const legacyDishes: Dish[] = [
      {
        id: "d1",
        categoryId: "cat-veg-starters",
        name: "Paneer Pakora",
        tagline: "",
        description: "",
        priceCents: 20000,
        imageUrl: null,
        imageAlt: "",
        ingredients: [],
        allergens: [],
        dietary: ["vegetarian"],
        accent: "#e8967a",
        available: true,
        featured: false,
        inShowcase: false,
        position: 0,
      },
    ]
    const groups = buildMenuGroups(legacyCategories, legacyDishes, "all")
    expect(groups.map((g) => g.name)).toEqual(["Veg Starters"])
    expect(groups.map((g) => g.name)).not.toContain("Soups")
  })
})