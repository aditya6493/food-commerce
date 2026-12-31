import { describe, expect, it } from "vitest"
import { categoryMenuStream, categoryTabLabel } from "@/lib/menu-stream"
import { ismailCategories } from "@/lib/ismail-menu"

describe("categoryMenuStream", () => {
  it("maps POS menu categories to veg, egg, and non-veg lanes", () => {
    const byId = Object.fromEntries(ismailCategories.map((c) => [c.id, categoryMenuStream(c)]))
    expect(byId["cat-biryanis-veg"]).toBe("veg")
    expect(byId["cat-biryanis-nonveg"]).toBe("non-veg")
    expect(byId["cat-biryanis-egg"]).toBe("egg")
    expect(byId["cat-veg-starters"]).toBe("veg")
    expect(byId["cat-non-veg-tandoor"]).toBe("non-veg")
  })
})

describe("categoryTabLabel", () => {
  it("drops redundant (Veg) markers in veg mode", () => {
    expect(categoryTabLabel("Biryani (Veg)", "veg")).toBe("Biryani")
    expect(categoryTabLabel("Chinese Noodles (Veg)", "veg")).toBe("Chinese Noodles")
  })
})