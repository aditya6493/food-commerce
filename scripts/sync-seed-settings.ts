/**
 * Merge starter contact fields (phone, email) into Supabase settings without wiping the rest.
 *
 *   npm run sync-settings
 *
 * Uses `.env.local` for NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY.
 */

import { createClient } from "@supabase/supabase-js"
import { SEED_CONTACT_PATCH } from "../lib/legacy-demo-contact"
import { seedSettings } from "../lib/seed"
import type { Settings } from "../lib/types"

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file)
  } catch {
    /* missing */
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
const key = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim()

if (!url || !key) {
  console.error("Need NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local")
  process.exit(1)
}

async function main() {
  const db = createClient(url!, key!, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data: row, error: readError } = await db.from("settings").select("data").eq("id", 1).maybeSingle()
  if (readError) {
    console.error(readError.message)
    process.exit(1)
  }

  const current = (row?.data ?? {}) as Partial<Settings>
  const next: Settings = {
    ...seedSettings,
    ...current,
    ...SEED_CONTACT_PATCH,
  }

  const { error: writeError } = await db.from("settings").upsert({ id: 1, data: next })
  if (writeError) {
    console.error(writeError.message)
    process.exit(1)
  }

  console.log(`Settings updated: phone ${next.phone}, email ${next.email}`)
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})