import { seedSettings } from "./seed"
import type { Settings } from "./types"

const LEGACY_TAGLINE = "Wood-fire kitchen & counter"
const LEGACY_STORY_TITLE = "One fire, one counter, a very short menu."
const LEGACY_ISMAIL_STORY_TITLE = "The Ismail story"
const LEGACY_PHONE = "+353 91 555 0142"
const LEGACY_EMAIL = "hello@ismail-biryani.com"
const LEGACY_DESCRIPTION =
  "Ismail Biryani serves veg, egg, and non-veg biryani, tandoori, curries, and Chinese plates from two Vijayawada locations. Order for pickup or delivery."
const LEGACY_HERO_INTRO =
  "Slow-cooked biryani, honest spice, made the Ismail way. From family packs to tandoori and curries — veg, egg, and non-veg across Vijayawada."

function isLegacyPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "")
  return phone === LEGACY_PHONE || digits.endsWith("915550142") || digits === "353915550142"
}

function isLegacyEmail(email: string): boolean {
  return email.trim().toLowerCase() === LEGACY_EMAIL
}

/** Old starter sample address (Ireland) — replaced with Ismail Biryani Vijayawada in seed. */
export function isLegacyDemoContact(settings: Pick<Settings, "addressLine" | "city">): boolean {
  return settings.addressLine === "18 Linden Quay" || settings.city === "Galway"
}

function isLegacyDemoBranding(settings: Settings): boolean {
  return (
    isLegacyDemoContact(settings) ||
    settings.tagline === LEGACY_TAGLINE ||
    settings.storyTitle === LEGACY_STORY_TITLE ||
    settings.storyTitle === LEGACY_ISMAIL_STORY_TITLE ||
    settings.heroTitle === "Fire, salt and whatever the boats brought in."
  )
}

export function upgradeLegacyDemoContact(settings: Settings): Settings {
  let next = settings

  if (isLegacyDemoBranding(settings)) {
    next = {
      ...next,
      tagline: seedSettings.tagline,
      description: seedSettings.description,
      addressLine: seedSettings.addressLine,
      addressLine2: seedSettings.addressLine2,
      city: seedSettings.city,
      postcode: seedSettings.postcode,
      mapUrl: seedSettings.mapUrl,
      mapUrl2: seedSettings.mapUrl2,
      timezone: seedSettings.timezone,
      deliveryNote: seedSettings.deliveryNote,
      heroTitle: seedSettings.heroTitle,
      heroIntro: seedSettings.heroIntro,
      storyTitle: seedSettings.storyTitle,
      storyBody: seedSettings.storyBody,
    }
  }

  if (isLegacyPhone(next.phone)) next = { ...next, phone: seedSettings.phone }
  if (isLegacyEmail(next.email)) next = { ...next, email: seedSettings.email }

  if (next.promoText === "Grand opening our new outlet Bhavanipuram.") {
    next = { ...next, promoText: seedSettings.promoText, promoLink: seedSettings.promoLink }
  }

  if (next.heroTitle === "Slow-cooked biryani, honest spice, made the Ismail way.") {
    next = { ...next, heroTitle: seedSettings.heroTitle, heroIntro: seedSettings.heroIntro }
  }

  if (next.description === LEGACY_DESCRIPTION) {
    next = { ...next, description: seedSettings.description }
  }

  if (next.heroIntro === LEGACY_HERO_INTRO) {
    next = { ...next, heroIntro: seedSettings.heroIntro }
  }

  return next
}

/** Contact fields copied from seed when pushing settings to production. */
export const SEED_CONTACT_PATCH: Pick<Settings, "phone" | "email"> = {
  phone: seedSettings.phone,
  email: seedSettings.email,
}