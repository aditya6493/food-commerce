import { ismailCategories, ismailDishes } from "./ismail-menu"
import type { Category, Dish, Settings, StorefrontData } from "./types"

/**
 * Sample content for Demo Mode. It is also what "Import sample menu" copies
 * into Supabase the first time a production database is connected.
 * Edit freely: nothing else depends on these exact values.
 */

export const seedSettings: Settings = {
  name: "Ismail Biryani",
  tagline: "Biryani & Indian kitchen",
  description:
    "Ismail Biryani serves veg, egg, and non-veg biryani, tandoori, curries, and Chinese plates from two Vijayawada locations. Order for pickup or delivery.",
  logoUrl: "/images/ismail-biryani-logo.svg",
  phone: "+91 88869 99991",
  email: "hello@ismailbiryani.com",
  addressLine: "76-8-42, ISMAIL BIRYANI, Cromby Road, YSR Statue, Bhavanipuram",
  addressLine2: "55-1-11, 100 Feet Road, Autonagar, Vijayawada, NTR, Andhra Pradesh, 520007",
  city: "Vijayawada, NTR, Andhra Pradesh",
  postcode: "520012",
  mapUrl: "https://maps.google.com/?q=76-8-42+Cromby+Road+Bhavanipuram+Vijayawada+520012",
  mapUrl2: "https://maps.google.com/?q=55-1-11+100+Feet+Road+Autonagar+Vijayawada+520007",
  timezone: "Asia/Kolkata",
  currency: "INR",
  locale: "en-IN",
  hours: {
    mon: { closed: true, open: "08:00", close: "22:00" },
    tue: { closed: false, open: "08:00", close: "22:00" },
    wed: { closed: false, open: "08:00", close: "22:00" },
    thu: { closed: false, open: "08:00", close: "22:00" },
    fri: { closed: false, open: "08:00", close: "23:00" },
    sat: { closed: false, open: "09:00", close: "23:00" },
    sun: { closed: false, open: "09:00", close: "16:00" },
  },
  orderingEnabled: true,
  pickupEnabled: true,
  deliveryEnabled: true,
  deliveryFeeCents: 350,
  deliveryMinimumCents: 2500,
  prepMinutes: 25,
  deliveryNote: "Delivery across Vijayawada and nearby areas. Pay the rider by cash or UPI.",
  heroTitle: "Dum hai, Dumdaar hai.",
  heroIntro:
    "Slow-cooked biryani, honest spice, made the Ismail way. From family packs to tandoori and curries — veg, egg, and non-veg across Vijayawada.",
  storyTitle: "The Ismail Story",
  storyBody:
    "Ismail Biryani grew from a family kitchen built around one thing: rice cooked low and slow, with spice you can taste in every grain.\n\nToday we run two kitchens in Vijayawada — Bhavanipuram and Autonagar — with separate veg, egg, and non-veg menus. Biryani is still the heart of it: small batches, traditional dum, and the same recipes passed down in the family.\n\nWhether you are ordering a jumbo pack for home or a plate at the counter, we keep the menu focused on what we do best.",
  instagramUrl: "https://instagram.com",
  brandAccent: "#13294B",
  promoText:
    "10% off your first online order — use code WELCOME10 at checkout · Grand opening at Bhavanipuram",
  promoLink: "/#menu",
}

export const seedCategories: Category[] = ismailCategories

export const seedDishes: Dish[] = ismailDishes

export const seedStorefront: StorefrontData = {
  settings: seedSettings,
  categories: seedCategories,
  dishes: seedDishes,
}
