import { z } from "zod"
import { RESERVATION_LOCATIONS } from "./types"

const trimmed = (max: number) => z.string().trim().max(max)

/** Guest counts offered on the reserve-a-table form. */
export const PARTY_SIZES = [2, 4, 6, 8, 10, 12] as const
export type PartySizeOption = (typeof PARTY_SIZES)[number]

export const reservationSchema = z.object({
  customerName: trimmed(80).min(2, "Please enter your name"),
  phone: trimmed(32).regex(/^[+()\d\s-]{6,}$/, "Please enter a phone number we can call"),
  email: z.union([z.literal(""), z.string().trim().max(120).email("That email doesn't look right")]),
  partySize: z
    .number()
    .int()
    .refine((n): n is PartySizeOption => (PARTY_SIZES as readonly number[]).includes(n), { message: "Choose a party size" }),
  location: z.enum(RESERVATION_LOCATIONS),
  reservedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  reservedTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a time"),
  notes: trimmed(500),
  company: z.string().max(200).optional(),
  startedAt: z.number().int().nonnegative().optional(),
  idempotencyKey: z.string().uuid().optional(),
})

export type ReservationInput = z.infer<typeof reservationSchema>