"use client"

import { upgradeLegacyDemoContact } from "./legacy-demo-contact"
import { isCurrentPosMenuSchema } from "./pos-menu-import"
import { seedStorefront } from "./seed"
import type { Category, Dish, Order, Settings, TableReservation } from "./types"

/**
 * Demo Mode "database": lives in this browser's localStorage only.
 * Nothing here is sent anywhere. Clearing it restores the sample restaurant.
 */

/** Bump when `seedStorefront` categories/dishes change so demo admin picks up the new menu. */
export const DEMO_MENU_REVISION = 6


export type DemoDb = {
  version: 2
  menuRevision: number
  settings: Settings
  categories: Category[]
  dishes: Dish[]
  orders: Order[]
  reservations: TableReservation[]
  /** true once the visitor has edited anything in the demo dashboard */
  edited: boolean
}

const KEY = "ismail-biryani:demo-db:v2"
const EVENT = "ismail-biryani:demo-db"

function menuFromSeed(): Pick<DemoDb, "categories" | "dishes"> {
  return {
    categories: structuredClone(seedStorefront.categories),
    dishes: structuredClone(seedStorefront.dishes),
  }
}

export function defaultDemoDb(): DemoDb {
  return {
    version: 2,
    menuRevision: DEMO_MENU_REVISION,
    settings: structuredClone(seedStorefront.settings),
    ...menuFromSeed(),
    orders: [],
    reservations: [],
    edited: false,
  }
}

function syncMenuRevision(db: DemoDb): DemoDb {
  const staleMenu = !isCurrentPosMenuSchema(db.categories, db.dishes)
  if ((db.menuRevision ?? 0) >= DEMO_MENU_REVISION && !staleMenu) return db
  return {
    ...db,
    version: 2,
    menuRevision: DEMO_MENU_REVISION,
    ...menuFromSeed(),
    settings: { ...seedStorefront.settings, ...db.settings },
  }
}

export function readDemoDb(): DemoDb | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as DemoDb
    if (parsed?.version !== 2 || !Array.isArray(parsed.dishes)) return null
    const settings = upgradeLegacyDemoContact({ ...seedStorefront.settings, ...parsed.settings })
    let db = syncMenuRevision({
      ...parsed,
      settings,
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : [],
    })
    if (
      db.menuRevision !== parsed.menuRevision ||
      db.dishes.length !== parsed.dishes.length ||
      settings.addressLine !== parsed.settings?.addressLine ||
      settings.storyTitle !== parsed.settings?.storyTitle ||
      settings.phone !== parsed.settings?.phone ||
      settings.email !== parsed.settings?.email
    ) {
      try {
        localStorage.setItem(KEY, JSON.stringify(db))
      } catch {
        /* quota */
      }
    }
    return db
  } catch {
    return null
  }
}

export function writeDemoDb(db: DemoDb): { ok: true } | { ok: false; message: string } {
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
    window.dispatchEvent(new Event(EVENT))
    return { ok: true }
  } catch {
    return {
      ok: false,
      message: "This browser's demo storage is full. Try a smaller photo, or reset the demo data.",
    }
  }
}

export function updateDemoDb(fn: (db: DemoDb) => DemoDb) {
  return writeDemoDb(fn(readDemoDb() ?? defaultDemoDb()))
}

export function clearDemoDb() {
  try {
    localStorage.removeItem(KEY)
  } catch {}
  window.dispatchEvent(new Event(EVENT))
}

/** Re-run `cb` when demo data changes in this tab or another tab. */
export function subscribeDemoDb(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) cb()
  }
  window.addEventListener(EVENT, cb)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener("storage", onStorage)
  }
}

export function demoId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`
}
