/**
 * Updates the featured biryani photo URL in Supabase (no layout or menu replace).
 * Uses `.env.local` for NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY.
 */

import { createClient } from "@supabase/supabase-js"
import { HERO_BIRYANI_ALT, HERO_BIRYANI_IMAGE } from "../lib/dish-images"

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file)
  } catch {
    /* file missing */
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
  const { data, error } = await db
    .from("dishes")
    .update({ image_url: HERO_BIRYANI_IMAGE, image_alt: HERO_BIRYANI_ALT })
    .eq("name", "Full Chicken Dum Biryani")
    .select("id")
  if (error) {
    console.error(error.message)
    process.exit(1)
  }
  if (!data?.length) {
    console.error('No dish named "Full Chicken Dum Biryani" found. Import the sample menu first.')
    process.exit(1)
  }
  console.log(`Updated hero dish image to ${HERO_BIRYANI_IMAGE}`)
  console.log("Hard-refresh the site (or restart npm run dev) if the old photo still appears.")
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})