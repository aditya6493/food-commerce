import { describe, expect, it } from "vitest"
import { isSupabaseSchemaMissing } from "@/lib/supabase/schema-ready"

describe("isSupabaseSchemaMissing", () => {
  it("detects missing table errors from PostgREST", () => {
    expect(
      isSupabaseSchemaMissing("Could not find the table 'public.settings' in the schema cache"),
    ).toBe(true)
  })

  it("ignores unrelated errors", () => {
    expect(isSupabaseSchemaMissing("Invalid API key")).toBe(false)
  })
})