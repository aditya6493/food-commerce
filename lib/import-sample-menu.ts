import type { SupabaseClient } from "@supabase/supabase-js"
import { fromDish } from "@/lib/data/mappers"
import { seedCategories, seedDishes, seedSettings } from "@/lib/seed"

export type ImportSampleMenuMode = "if-empty" | "replace"

export type ImportSampleMenuResult = { ok: true; categories: number; dishes: number } | { ok: false; message: string }

/** Copy starter categories and dishes into Supabase (used by admin and `npm run import-menu`). */
export async function importSampleMenuToSupabase(
  client: SupabaseClient,
  options: { mode: ImportSampleMenuMode; fillSettingsIfEmpty?: boolean },
): Promise<ImportSampleMenuResult> {
  const fillSettings = options.fillSettingsIfEmpty ?? true
  const { count } = await client.from("dishes").select("id", { count: "exact", head: true })
  const dishCount = count ?? 0

  if (options.mode === "if-empty" && dishCount > 0) {
    return { ok: false, message: "Your menu already has dishes, so the sample wasn't imported. Use replace mode instead." }
  }

  if (options.mode === "replace") {
    const { error: dishDel } = await client.from("dishes").delete().gte("position", 0)
    if (dishDel) return { ok: false, message: `Could not clear dishes: ${dishDel.message}` }
    const { error: catDel } = await client.from("categories").delete().gte("position", 0)
    if (catDel) return { ok: false, message: `Could not clear categories: ${catDel.message}` }
  }

  const { data: cats, error: catError } = await client
    .from("categories")
    .insert(seedCategories.map(({ name, note, position }) => ({ name, note, position })))
    .select("id,position")
  if (catError) return { ok: false, message: `Import failed: ${catError.message}` }

  const idFor = new Map(seedCategories.map((c) => [c.id, cats.find((x) => x.position === c.position)?.id ?? null]))

  const { error: dishError } = await client.from("dishes").insert(
    seedDishes.map(({ id: _id, ...d }) =>
      fromDish({ ...d, categoryId: d.categoryId ? (idFor.get(d.categoryId) ?? null) : null }),
    ),
  )
  if (dishError) return { ok: false, message: `Import failed: ${dishError.message}` }

  if (fillSettings) {
    const { data: existing } = await client.from("settings").select("data").eq("id", 1).maybeSingle()
    if (!existing?.data || Object.keys(existing.data as object).length === 0) {
      await client.from("settings").upsert({ id: 1, data: seedSettings })
    }
  }

  return { ok: true, categories: seedCategories.length, dishes: seedDishes.length }
}