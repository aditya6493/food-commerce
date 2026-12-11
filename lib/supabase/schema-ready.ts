/** PostgREST when migrations have not been applied yet (common during first deploy). */
export function isSupabaseSchemaMissing(message: string): boolean {
  const m = message.toLowerCase()
  return (
    m.includes("could not find the table") ||
    m.includes("schema cache") ||
    (m.includes("relation") && m.includes("does not exist"))
  )
}