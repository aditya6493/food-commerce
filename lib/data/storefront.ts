import "server-only"
import { cacheLife, cacheTag } from "next/cache"
import { IS_LIVE } from "@/lib/env"
import { seedStorefront } from "@/lib/seed"
import type { StorefrontData } from "@/lib/types"
import { readCatalog } from "./catalog"
import { isSupabaseSchemaMissing } from "@/lib/supabase/schema-ready"

export const STOREFRONT_TAG = "storefront"

async function readLiveCatalogCached(): Promise<StorefrontData> {
  "use cache"
  cacheTag(STOREFRONT_TAG)
  cacheLife("minutes")
  const { createPublicClient } = await import("@/lib/supabase/public")
  return readCatalog(createPublicClient())
}

/**
 * Everything the public site renders. Cached and shared between visitors;
 * dashboard edits call updateTag(STOREFRONT_TAG) so changes appear at once.
 */
export async function getStorefrontData(): Promise<StorefrontData> {
  if (!IS_LIVE) return seedStorefront
  try {
    return await readLiveCatalogCached()
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    // Hostinger often has Supabase env vars before `npm run setup` — let the build finish.
    if (isSupabaseSchemaMissing(message)) return seedStorefront
    throw err
  }
}
