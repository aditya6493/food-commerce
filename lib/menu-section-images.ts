import { HERO_BIRYANI_IMAGE } from "@/lib/dish-images"
import type { Dish } from "@/lib/types"
import type { MenuSectionKey } from "@/lib/menu-section"

export type MenuCoverKey = MenuSectionKey

const MENU_CATEGORY_IMAGE_VERSION = "1"

/** Default cover photo per menu section (overridden by a dish photo when available). */
export const MENU_SECTION_IMAGES: Record<MenuSectionKey, string> = {
  biryani: HERO_BIRYANI_IMAGE,
  soups: `/images/menu/categories/soups.jpg?v=${MENU_CATEGORY_IMAGE_VERSION}`,
  starters: `/images/menu/categories/starters.jpg?v=${MENU_CATEGORY_IMAGE_VERSION}`,
  tandoori: `/images/menu/categories/tandoori.jpg?v=${MENU_CATEGORY_IMAGE_VERSION}`,
  curries: `/images/menu/categories/curries.jpg?v=${MENU_CATEGORY_IMAGE_VERSION}`,
  bread: `/images/menu/categories/bread.jpg?v=${MENU_CATEGORY_IMAGE_VERSION}`,
  chinese: `/images/menu/categories/chinese.jpg?v=${MENU_CATEGORY_IMAGE_VERSION}`,
  sides: `/images/menu/categories/sides.jpg?v=${MENU_CATEGORY_IMAGE_VERSION}`,
  more: `/images/menu/categories/more.jpg?v=${MENU_CATEGORY_IMAGE_VERSION}`,
}

export const MENU_SECTION_IMAGE_ALTS: Record<MenuSectionKey, string> = {
  biryani: "Chicken dum biryani",
  soups: "Soup bowl",
  starters: "Indian starters and snacks",
  tandoori: "Tandoori from the clay oven",
  curries: "Curry with rice",
  bread: "Fresh naan bread",
  chinese: "Noodles and fried rice",
  sides: "Rice and sides",
  more: "Desserts and drinks",
}

export function menuSectionImage(key: MenuSectionKey, dishes: Dish[]): { url: string; alt: string } {
  const fromDish = dishes.find((d) => d.imageUrl)?.imageUrl
  return {
    url: fromDish ?? MENU_SECTION_IMAGES[key],
    alt: MENU_SECTION_IMAGE_ALTS[key],
  }
}