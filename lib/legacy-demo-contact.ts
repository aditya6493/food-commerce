import { seedSettings } from "./seed"
import type { Settings } from "./types"

const LEGACY_TAGLINE = "Wood-fire kitchen & counter"
const LEGACY_STORY_TITLE = "One fire, one counter, a very short menu."
const LEGACY_ISMAIL_STORY_TITLE = "The Ismail story"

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
  if (!isLegacyDemoBranding(settings)) return settings
  return {
    ...settings,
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