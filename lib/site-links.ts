/** Canonical storefront paths and helpers for links (nav, footer, shareable URLs). */

import { getMenuPublicUrl } from "@/lib/site-url"
import type { Settings } from "@/lib/types"

export type OutletDirection = {
  label: string
  href: string
}

export type OutletCall = {
  label: string
  href: string
  phoneDisplay: string
}

/** Set true when the homepage combos section and nav links should appear again. */
export const SITE_COMBOS_ENABLED = false

/** Set true to show the homepage “Ismail Specials” showcase and related nav links. */
export const SITE_SPECIALS_ENABLED = false

/** Set true to show the homepage story section and “Our story” nav links. */
export const SITE_STORY_ENABLED = false

/** Set true to show the circular + quick-add on menu rows (and + on showcase “Add to order”). */
export const SITE_SHOW_DISH_PLUS_ICON = false

/** Primary “full menu” link — menu subdomain when configured, otherwise `/menu`. */
export function menuSiteHref(): string {
  return getMenuPublicUrl("/") ?? SITE_PATHS.menu
}

export const SITE_PATHS = {
  home: "/",
  menu: "/menu",
  plates: "/#plates",
  combos: "/#combos",
  story: "/#story",
  visit: "/#visit",
  book: "/#book",
  reserve: "/#reserve",
  checkout: "/checkout",
  admin: "/admin",
} as const

export const BOOK_HASH = "#book"
export const RESERVE_HASH = "#reserve"

export function dishPath(dishId: string, pathname = "/") {
  const params = new URLSearchParams()
  params.set("dish", dishId)
  return `${pathname}?${params.toString()}`
}

export function telHref(phone: string | null | undefined): string | undefined {
  if (!phone) return undefined
  const tel = phone.replace(/[^\d+]/g, "")
  return tel ? `tel:${tel}` : undefined
}

export function directionsHref(mapUrl: string | null | undefined): string {
  return mapUrl?.trim() || SITE_PATHS.visit
}

/** Google Maps (or other) links for each restaurant outlet. */
export function outletDirections(
  settings: Pick<Settings, "addressLine2" | "city" | "mapUrl" | "mapUrl2">,
): OutletDirection[] {
  const primary = settings.mapUrl?.trim()
  const secondary = settings.mapUrl2?.trim()
  const hasSecond = Boolean(settings.addressLine2?.trim())
  const items: OutletDirection[] = []

  if (primary) {
    items.push({
      label: hasSecond ? "Bhavanipuram" : settings.city.split(",")[0]?.trim() || "Get directions",
      href: primary,
    })
  }
  if (hasSecond && secondary) {
    items.push({ label: "Autonagar", href: secondary })
  }
  return items
}

/** `tel:` links for each outlet (same restaurant phone, labelled by location). */
export function outletCalls(settings: Pick<Settings, "addressLine2" | "city" | "phone">): OutletCall[] {
  const href = telHref(settings.phone)
  const phoneDisplay = settings.phone?.trim()
  if (!href || !phoneDisplay) return []

  const hasSecond = Boolean(settings.addressLine2?.trim())
  if (hasSecond) {
    return [
      { label: "Bhavanipuram", href, phoneDisplay },
      { label: "Autonagar", href, phoneDisplay },
    ]
  }
  const label = settings.city.split(",")[0]?.trim() || "Call us"
  return [{ label, href, phoneDisplay }]
}