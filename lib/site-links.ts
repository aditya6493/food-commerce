/** Canonical storefront paths and helpers for links (nav, footer, shareable URLs). */

export const SITE_PATHS = {
  home: "/",
  menu: "/#menu",
  plates: "/#plates",
  combos: "/#combos",
  story: "/#story",
  visit: "/#visit",
  reserve: "/#reserve",
  checkout: "/checkout",
  admin: "/admin",
} as const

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