import { describe, expect, it } from "vitest"
import { dishMenuBlurb } from "@/lib/dish-menu-blurb"

describe("dishMenuBlurb", () => {
  it("prefers tagline and description", () => {
    expect(
      dishMenuBlurb({
        name: "Test",
        tagline: "Custom line",
        description: "Longer",
        categoryId: "cat-x",
      }),
    ).toBe("Custom line")
  })

  it("infers biryani copy from dish names", () => {
    expect(
      dishMenuBlurb({
        name: "Mini Chicken Dum Biryani",
        tagline: "",
        description: "",
        categoryId: "cat-biryani-chicken",
      }),
    ).toContain("Smaller plate")
    expect(
      dishMenuBlurb({
        name: "Chicken Fry Piece Biryani",
        tagline: "",
        description: "",
        categoryId: "cat-biryani-chicken",
      }),
    ).toContain("fried chicken")
  })
})