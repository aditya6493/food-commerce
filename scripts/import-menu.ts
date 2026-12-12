/**
 * Push the starter menu (lib/seed.ts) into your linked Supabase project.
 *
 *   npm run import-menu              import only when the menu is empty
 *   npm run import-menu -- --replace --yes   replace all categories and dishes
 *
 * Reads `.env.local` then `.env` for NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY.
 * Never paste the secret key into chat — keep it in .env.local only.
 */

import { createClient } from "@supabase/supabase-js"
import { importSampleMenuToSupabase } from "../lib/import-sample-menu"

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file)
  } catch {
    /* file missing */
  }
}

const replace = process.argv.includes("--replace")
const yes = process.argv.includes("--yes")

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
const key = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim()

if (!url || !key) {
  console.error(
    "Missing Supabase env vars. Add to .env.local:\n  NEXT_PUBLIC_SUPABASE_URL\n  SUPABASE_SECRET_KEY",
  )
  process.exit(1)
}

if (replace && !yes) {
  console.error("Replace mode deletes every category and dish. Re-run with: npm run import-menu -- --replace --yes")
  process.exit(1)
}

async function main() {
  const client = createClient(url!, key!, { auth: { persistSession: false, autoRefreshToken: false } })
  const result = await importSampleMenuToSupabase(client, { mode: replace ? "replace" : "if-empty" })
  if (!result.ok) {
    console.error(result.message)
    process.exit(1)
  }
  console.log(`Sample menu loaded: ${result.categories} categories, ${result.dishes} dishes.`)
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})