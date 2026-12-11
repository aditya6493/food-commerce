import { describe, expect, it } from "vitest"
import { categoryMenuStream, categoryTabLabel } from "@/lib/menu-stream"
import { ismailCategories } from "@/lib/ismail-menu"

describe("categoryMenuStream", () => {
  it("maps Ismail demo categories to veg, egg, and non-veg lanes", () => {
    const byId = Object.fromEntries(ismailCategories.map((c) => [c.id, categoryMenuStream(c)]))
    expect(byId["cat-veg-biryani"]).toBe("veg")
    expect(byId["cat-biryani-chicken"]).toBe("non-veg")
    expect(byId["cat-egg-biryani"]).toBe("egg")
    expect(byId["cat-tandoori-chicken"]).toBe("non-veg")
  })
})

describe("categoryTabLabel", () => {
  it("drops redundant (Veg) markers in veg mode", () => {
    expect(categoryTabLabel("Biryani (Veg)", "veg")).toBe("Biryani")
    expect(categoryTabLabel("Chinese Noodles (Veg)", "veg")).toBe("Chinese Noodles")
  })
})