/** Bump when replacing files under public/images/hero/customers/uploads/ (cache bust). */
export const HERO_CUSTOMER_PORTRAIT_VERSION = "20251217"

export const HERO_CUSTOMER_PORTRAIT_COUNT = 25

export function heroCustomerPortraitSrc(index: number): string {
  const n = String(index + 1).padStart(2, "0")
  return `/images/hero/customers/uploads/${n}.jpg?v=${HERO_CUSTOMER_PORTRAIT_VERSION}`
}