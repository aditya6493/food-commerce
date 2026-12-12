import { DAY_KEYS, type DayKey, type OpeningHours } from "./types"
import { isValidHHMM, isValidRequestedTime, localClock } from "./hours"

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}

function windowFor(hours: OpeningHours, day: DayKey): [number, number] | null {
  const d = hours[day]
  if (!d || d.closed) return null
  const open = toMinutes(d.open)
  let close = toMinutes(d.close)
  if (close <= open) close += 24 * 60
  return [open, close]
}

/** Calendar date YYYY-MM-DD in the restaurant timezone. */
export function ymdInTimezone(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date)
  } catch {
    return date.toISOString().slice(0, 10)
  }
}

export function dayKeyForYmd(ymd: string, timeZone: string): DayKey {
  const [y, mo, da] = ymd.split("-").map(Number)
  const utc = new Date(Date.UTC(y, mo - 1, da, 12, 0))
  const { day } = localClock(utc, timeZone)
  return DAY_KEYS.includes(day) ? day : "mon"
}

const LAST_SLOT_BEFORE_CLOSE_MIN = 15

function slotWithinWindow(hours: OpeningHours, day: DayKey, requested: string): boolean {
  const w = windowFor(hours, day)
  if (!w || !isValidHHMM(requested)) return false
  let t = toMinutes(requested)
  if (t < w[0] && w[1] > 1440) t += 1440
  return t >= w[0] && t <= w[1] - LAST_SLOT_BEFORE_CLOSE_MIN
}

/** 15-minute reservation slots for a given calendar day. */
export function reservationSlotsForDate(
  hours: OpeningHours,
  reservedDate: string,
  now: Date,
  timeZone: string,
  leadMinutes: number,
): string[] {
  const day = dayKeyForYmd(reservedDate, timeZone)
  const w = windowFor(hours, day)
  if (!w) return []
  const today = ymdInTimezone(now, timeZone)
  const isToday = reservedDate === today
  const { minutes } = localClock(now, timeZone)
  const start = isToday ? Math.max(w[0], Math.ceil((minutes + leadMinutes) / 15) * 15) : w[0]
  const out: string[] = []
  for (let t = start; t <= w[1] - LAST_SLOT_BEFORE_CLOSE_MIN; t += 15) {
    const m = t % 1440
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`)
  }
  return out
}

export type ReservationTimeCheck = "ok" | "date_invalid" | "closed" | "time_invalid"

const MAX_DAYS_AHEAD = 30
export const RESERVATION_LEAD_MINUTES = 60

/** Server validation for a table reservation date and time. */
export function checkReservationTime(
  hours: OpeningHours,
  now: Date,
  timeZone: string,
  reservedDate: string,
  reservedTime: string,
  leadMinutes: number,
): ReservationTimeCheck {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(reservedDate)) return "date_invalid"
  const today = ymdInTimezone(now, timeZone)
  if (reservedDate < today) return "date_invalid"
  const max = new Date(now)
  max.setUTCDate(max.getUTCDate() + MAX_DAYS_AHEAD)
  if (reservedDate > ymdInTimezone(max, timeZone)) return "date_invalid"

  const day = dayKeyForYmd(reservedDate, timeZone)
  if (!windowFor(hours, day)) return "closed"

  if (reservedDate === today) {
    if (isValidRequestedTime(hours, now, timeZone, reservedTime, leadMinutes)) return "ok"
    return "time_invalid"
  }
  return slotWithinWindow(hours, day, reservedTime) ? "ok" : "time_invalid"
}

export function addDaysToYmd(ymd: string, days: number, timeZone: string): string {
  const [y, mo, da] = ymd.split("-").map(Number)
  const utc = new Date(Date.UTC(y, mo - 1, da + days, 12, 0))
  return ymdInTimezone(utc, timeZone)
}

/** Quick-pick dates shown in the reserve modal (today + the next days). */
export function reservationDateChoices(startYmd: string, timeZone: string, count = 7): string[] {
  const out: string[] = []
  let cur = startYmd
  for (let i = 0; i < count; i++) {
    out.push(cur)
    cur = addDaysToYmd(cur, 1, timeZone)
  }
  return out
}

export function dateCardParts(ymd: string, todayYmd: string, timeZone: string) {
  const [y, mo, da] = ymd.split("-").map(Number)
  const utc = new Date(Date.UTC(y, mo - 1, da, 12, 0))
  const fmt = (opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-IN", { timeZone, ...opts }).format(utc)
  const weekday = fmt({ weekday: "short" }).toUpperCase()
  return {
    headline: ymd === todayYmd ? "TODAY" : weekday,
    day: da,
    month: fmt({ month: "short" }),
  }
}

/** 24h HH:MM → "6:30 PM" for slot buttons. */
export function formatSlotLabel(hhmm: string, locale: string) {
  const [h, m] = hhmm.split(":").map(Number)
  const d = new Date(Date.UTC(2000, 0, 1, h, m))
  try {
    return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" }).format(d)
  } catch {
    return hhmm
  }
}

const DINNER_FROM = 17 * 60

export function groupReservationSlots(slots: string[]): { id: string; label: string; slots: string[] }[] {
  const lunch: string[] = []
  const dinner: string[] = []
  for (const s of slots) {
    if (toMinutes(s) < DINNER_FROM) lunch.push(s)
    else dinner.push(s)
  }
  const groups: { id: string; label: string; slots: string[] }[] = []
  if (lunch.length) groups.push({ id: "lunch", label: "Lunch", slots: lunch })
  if (dinner.length) groups.push({ id: "dinner", label: "Dinner", slots: dinner })
  if (!groups.length && slots.length) groups.push({ id: "times", label: "Available times", slots })
  return groups
}

export function reservationDayHoursNote(hours: OpeningHours, reservedDate: string, timeZone: string, locale: string) {
  const day = dayKeyForYmd(reservedDate, timeZone)
  const d = hours[day]
  if (!d || d.closed) return "We're closed on this day — pick another date."
  const open = formatSlotLabel(d.open, locale)
  const close = formatSlotLabel(d.close, locale)
  return `Open ${open} to ${close} on this day.`
}