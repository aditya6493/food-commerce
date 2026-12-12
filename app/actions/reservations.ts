"use server"

import { createHash } from "node:crypto"
import { headers } from "next/headers"
import { fieldErrors } from "@/lib/checkout-schema"
import { clientAddress, rateLimitKey, trustedProxyHops } from "@/lib/client-ip"
import { readCatalogFresh } from "@/lib/data/catalog"
import { IS_LIVE } from "@/lib/env"
import { checkReservationTime } from "@/lib/reservation-hours"
import { reservationSchema } from "@/lib/reservation-schema"
import { rateLimit } from "@/lib/rate-limit"

export type PlaceReservationResult =
  | { ok: true; reservationId: string; reservationNumber: string }
  | { ok: false; message: string; fields?: Record<string, string> }

const MIN_FILL_MS = 2500
const MAX_PER_CLIENT = 6
const MAX_TOTAL = 40
const WINDOW_MINUTES = 15
const LEAD_MINUTES = 60
const MAX_ATTEMPTS_PER_PROCESS = 15
const PROXY_HOPS = trustedProxyHops(process.env.TRUSTED_PROXY)
let warnedNoClientIp = false

const TOO_MANY = "Too many reservation attempts from this connection. Please call us instead."
const BUSY = "We're receiving a lot of requests right now. Please try again in a few minutes or call us."

export async function placeReservation(input: unknown): Promise<PlaceReservationResult> {
  if (!IS_LIVE) {
    return { ok: false, message: "This site is in demo mode — reservations are saved only in this browser." }
  }

  const parsed = reservationSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", fields: fieldErrors(parsed.error) }
  }
  const data = parsed.data

  if (data.company || !data.startedAt || Date.now() - data.startedAt < MIN_FILL_MS) {
    return { ok: false, message: "We couldn't send that request. Please try again in a moment." }
  }

  const ip = clientAddress(await headers(), PROXY_HOPS)
  let ipHash: string | null = null
  if (ip) {
    const salt = process.env.ORDER_IP_SALT || process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || ""
    ipHash = createHash("sha256").update(`${salt}:${rateLimitKey(ip)}`).digest("hex").slice(0, 32)
    if (!rateLimit(`reserve:${ipHash}`, MAX_ATTEMPTS_PER_PROCESS, WINDOW_MINUTES * 60_000)) {
      return { ok: false, message: TOO_MANY }
    }
  } else if (!warnedNoClientIp) {
    warnedNoClientIp = true
    console.warn("[ismail-biryani] A reservation arrived without a client IP for rate limiting.")
  }

  const { settings } = await readCatalogFresh()
  const timing = checkReservationTime(
    settings.hours,
    new Date(),
    settings.timezone,
    data.reservedDate,
    data.reservedTime,
    LEAD_MINUTES,
  )
  if (timing === "date_invalid") {
    return { ok: false, message: "That date isn't available.", fields: { reservedDate: "Choose a valid date" } }
  }
  if (timing === "closed") {
    return { ok: false, message: "We're closed on that day. Pick another date or call us.", fields: { reservedDate: "Closed" } }
  }
  if (timing === "time_invalid") {
    return {
      ok: false,
      message: "That time isn't available. Pick another slot or call us.",
      fields: { reservedTime: "Unavailable" },
    }
  }

  const { createServiceClient } = await import("@/lib/supabase/admin")
  const db = createServiceClient()
  const since = new Date(Date.now() - WINDOW_MINUTES * 60_000).toISOString()

  if (data.idempotencyKey) {
    const { data: existing } = await db
      .from("table_reservations")
      .select("id, number")
      .eq("idempotency_key", data.idempotencyKey)
      .maybeSingle()
    if (existing) {
      return { ok: true, reservationId: existing.id, reservationNumber: String(existing.number) }
    }
  }

  if (ipHash) {
    const { count } = await db
      .from("table_reservations")
      .select("id", { count: "exact", head: true })
      .eq("client_ip_hash", ipHash)
      .gte("created_at", since)
    if ((count ?? 0) >= MAX_PER_CLIENT) return { ok: false, message: TOO_MANY }
  }

  const { count: total } = await db
    .from("table_reservations")
    .select("id", { count: "exact", head: true })
    .gte("created_at", since)
  if ((total ?? 0) >= MAX_TOTAL) return { ok: false, message: BUSY }

  const row = {
    customer_name: data.customerName,
    phone: data.phone,
    email: data.email ?? "",
    party_size: data.partySize,
    location: data.location,
    reserved_date: data.reservedDate,
    reserved_time: data.reservedTime,
    notes: data.notes ?? "",
    client_ip_hash: ipHash,
    idempotency_key: data.idempotencyKey ?? null,
  }

  const { data: inserted, error } = await db.from("table_reservations").insert(row).select("id, number").single()
  if (error) {
    if (error.code === "23505" && data.idempotencyKey) {
      const { data: dup } = await db
        .from("table_reservations")
        .select("id, number")
        .eq("idempotency_key", data.idempotencyKey)
        .maybeSingle()
      if (dup) return { ok: true, reservationId: dup.id, reservationNumber: String(dup.number) }
    }
    console.error("[reservations]", error.message)
    return { ok: false, message: "We couldn't save your reservation. Please call us and we'll book you in." }
  }

  return { ok: true, reservationId: inserted.id, reservationNumber: String(inserted.number) }
}