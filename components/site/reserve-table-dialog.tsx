"use client"

import { useEffect, useMemo, useRef, useState, useTransition } from "react"
import { Calendar, Check, Loader2, Minus, Plus } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { placeReservation } from "@/app/actions/reservations"
import { useStore } from "@/components/providers/store-provider"
import { fieldErrors } from "@/lib/checkout-schema"
import { demoId, updateDemoDb } from "@/lib/demo-db"
import { LOCATION_LABELS } from "@/lib/reservation-labels"
import {
  checkReservationTime,
  dateCardParts,
  formatSlotLabel,
  groupReservationSlots,
  reservationDateChoices,
  reservationDayHoursNote,
  reservationSlotsForDate,
  ymdInTimezone,
} from "@/lib/reservation-hours"
import { PARTY_SIZES, reservationSchema, type PartySizeOption } from "@/lib/reservation-schema"
import { RESERVATION_LOCATIONS, type ReservationLocation, type TableReservation } from "@/lib/types"
import { cn } from "@/lib/utils"

const RESERVE_PANEL =
  "bg-brand-primary text-brand-secondary [--ink:var(--brand-secondary)] [--ink-soft:color-mix(in_oklab,var(--brand-secondary)_62%,var(--brand-primary))] [--line:rgb(235_213_200_/_0.22)] ring-brand-secondary/20"

const FIELD_HEIGHT = "!h-10 min-h-10 max-h-10 box-border py-0"
const FIELD_INPUT = cn(
  FIELD_HEIGHT,
  "rounded-sm border-0 bg-white px-3.5 text-brand-primary shadow-none ring-1 ring-brand-primary/15 placeholder:text-brand-primary/45 focus-visible:ring-2 focus-visible:ring-brand-secondary/50 md:text-sm",
)

function chip(selected: boolean) {
  return cn(
    "rounded-sm font-semibold shadow-none transition",
    selected
      ? "bg-brand-secondary text-brand-primary ring-1 ring-brand-secondary"
      : "bg-transparent text-brand-secondary ring-1 ring-brand-secondary/28 hover:bg-brand-secondary/8",
  )
}

function newReservationKey() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("")
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

type Done = { number: string; demo: boolean; name: string; date: string; time: string; location: ReservationLocation; partySize: number }

const dialogChrome = cn(
  RESERVE_PANEL,
  "max-h-[calc(100svh-1rem)] max-w-lg gap-0 overflow-y-auto rounded-sm border-0 p-0 sm:max-w-[min(34rem,calc(100%-1rem))]",
  "[&_[data-slot=dialog-close]]:top-3 [&_[data-slot=dialog-close]]:right-3 [&_[data-slot=dialog-close]]:rounded-sm [&_[data-slot=dialog-close]]:text-brand-secondary [&_[data-slot=dialog-close]]:hover:bg-brand-secondary/12",
)

export function ReserveTableDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? <ReserveTableBody onDone={() => onOpenChange(false)} /> : null}
    </Dialog>
  )
}

function ReserveTableBody({ onDone }: { onDone: () => void }) {
  const { settings, mode } = useStore()
  const startedAt = useRef(Date.now())
  const idempotencyKey = useRef(newReservationKey())
  const moreDateRef = useRef<HTMLInputElement>(null)
  const [pending, startTransition] = useTransition()
  const [done, setDone] = useState<Done | null>(null)
  const [formError, setFormError] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})

  const today = useMemo(() => ymdInTimezone(new Date(), settings.timezone), [settings.timezone])
  const maxDate = useMemo(() => {
    const d = new Date()
    d.setUTCDate(d.getUTCDate() + 30)
    return ymdInTimezone(d, settings.timezone)
  }, [settings.timezone])

  const quickDates = useMemo(() => reservationDateChoices(today, settings.timezone, 7), [today, settings.timezone])

  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    email: "",
    partySize: 2 as PartySizeOption,
    location: "bhavanipuram" as ReservationLocation,
    reservedDate: today,
    reservedTime: "",
    notes: "",
    company: "",
  })

  const slots = useMemo(
    () => reservationSlotsForDate(settings.hours, form.reservedDate, new Date(), settings.timezone, 60),
    [settings.hours, form.reservedDate, settings.timezone],
  )

  const slotGroups = useMemo(() => groupReservationSlots(slots), [slots])
  const hoursNote = useMemo(
    () => reservationDayHoursNote(settings.hours, form.reservedDate, settings.timezone, settings.locale),
    [settings.hours, form.reservedDate, settings.timezone, settings.locale],
  )

  const partyIndex = PARTY_SIZES.indexOf(form.partySize)

  useEffect(() => {
    if (form.reservedTime && !slots.includes(form.reservedTime)) {
      setForm((f) => ({ ...f, reservedTime: slots[0] ?? "" }))
    } else if (!form.reservedTime && slots[0]) {
      setForm((f) => ({ ...f, reservedTime: slots[0] }))
    }
  }, [slots, form.reservedTime])

  const set =
    <K extends keyof typeof form>(key: K) =>
    (value: (typeof form)[K]) => {
      setForm((f) => ({ ...f, [key]: value }))
      setErrors((e) => {
        const next = { ...e }
        delete next[key as string]
        return next
      })
    }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError("")
    const payload = {
      ...form,
      partySize: Number(form.partySize),
      startedAt: startedAt.current,
      idempotencyKey: idempotencyKey.current,
    }
    const parsed = reservationSchema.safeParse(payload)
    if (!parsed.success) {
      const fe = fieldErrors(parsed.error)
      setErrors(fe)
      setFormError(fe.reservedTime ?? fe.reservedDate ?? "Please check the highlighted fields.")
      return
    }

    const timing = checkReservationTime(
      settings.hours,
      new Date(),
      settings.timezone,
      parsed.data.reservedDate,
      parsed.data.reservedTime,
      60,
    )
    if (timing !== "ok") {
      setFormError(
        timing === "closed"
          ? "We're closed on that day — pick another date or call us."
          : "That time isn't available anymore. Pick another slot.",
      )
      return
    }

    startTransition(async () => {
      if (mode === "demo") {
        await new Promise((r) => setTimeout(r, 500))
        const stamp = new Date().toISOString()
        const number = `R-${Math.floor(1000 + Math.random() * 9000)}`
        const reservation: TableReservation = {
          id: demoId("res"),
          number,
          status: "new",
          customerName: parsed.data.customerName,
          phone: parsed.data.phone,
          email: parsed.data.email,
          partySize: parsed.data.partySize,
          location: parsed.data.location,
          reservedDate: parsed.data.reservedDate,
          reservedTime: parsed.data.reservedTime,
          notes: parsed.data.notes,
          createdAt: stamp,
          updatedAt: stamp,
          demo: true,
        }
        updateDemoDb((db) => ({
          ...db,
          reservations: [reservation, ...(db.reservations ?? [])].slice(0, 100),
        }))
        setDone({
          number,
          demo: true,
          name: parsed.data.customerName,
          date: parsed.data.reservedDate,
          time: parsed.data.reservedTime,
          location: parsed.data.location,
          partySize: parsed.data.partySize,
        })
        return
      }

      try {
        const res = await placeReservation(parsed.data)
        if (!res.ok) {
          setErrors(res.fields ?? {})
          setFormError(res.message)
          return
        }
        setDone({
          number: res.reservationNumber,
          demo: false,
          name: parsed.data.customerName,
          date: parsed.data.reservedDate,
          time: parsed.data.reservedTime,
          location: parsed.data.location,
          partySize: parsed.data.partySize,
        })
      } catch {
        setFormError("We couldn't reach the restaurant. Check your connection and try again.")
      }
    })
  }

  if (done) {
    return (
      <DialogContent className={cn(dialogChrome, "p-8")}>
        <p className="grid size-12 place-items-center rounded-sm bg-brand-secondary/14 ring-1 ring-brand-secondary/28">
          <Check className="size-6 text-brand-secondary" strokeWidth={2.25} />
        </p>
        <DialogTitle className="mt-4 font-display text-2xl text-brand-secondary">Table reserved</DialogTitle>
        <DialogDescription className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">
          {done.demo ? "Demo only — saved in this browser. " : ""}
          Thanks, {done.name}. We have reservation #{done.number} for {done.partySize}{" "}
          {done.partySize === 1 ? "guest" : "guests"} at {LOCATION_LABELS[done.location]} on {done.date} at{" "}
          {formatSlotLabel(done.time, settings.locale)}. We&apos;ll call to confirm.
        </DialogDescription>
        <Button
          type="button"
          onClick={onDone}
          className="mt-6 h-11 w-full rounded-sm bg-brand-secondary text-sm font-semibold text-brand-primary hover:bg-brand-secondary/95"
        >
          Done
        </Button>
      </DialogContent>
    )
  }

  const noSlots = slots.length === 0
  const customDate = !quickDates.includes(form.reservedDate)

  return (
    <DialogContent className={dialogChrome}>
      <form onSubmit={submit} className="p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8">
        <header className="pr-8">
          <p className="eyebrow text-brand-secondary/55">Reserve a table</p>
          <DialogTitle className="mt-2 font-display text-[1.75rem] leading-tight text-brand-secondary sm:text-3xl">
            Request your table.
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm leading-relaxed text-ink-soft">
            Pick a day and time at Bhavanipuram or Autonagar. We confirm every request by phone.
          </DialogDescription>
        </header>

        <Input
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          name="company"
          value={form.company}
          onChange={(e) => set("company")(e.target.value)}
          className="pointer-events-none absolute -left-[9999px] h-px w-px opacity-0"
        />

        <fieldset className="mt-7">
          <legend className="eyebrow text-brand-secondary/55">Location</legend>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {RESERVATION_LOCATIONS.map((loc) => (
              <Button
                key={loc}
                type="button"
                variant="outline"
                onClick={() => set("location")(loc)}
                className={cn("h-10 w-full shadow-none", chip(form.location === loc))}
              >
                {LOCATION_LABELS[loc]}
              </Button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-7">
          <legend className="eyebrow text-brand-secondary/55">Date</legend>
          <div className="mt-2.5 grid grid-cols-4 gap-2">
            {quickDates.map((ymd) => {
              const parts = dateCardParts(ymd, today, settings.timezone)
              const selected = form.reservedDate === ymd
              return (
                <button
                  key={ymd}
                  type="button"
                  onClick={() => set("reservedDate")(ymd)}
                  className={cn("flex min-h-[4.25rem] flex-col items-center justify-center gap-0.5 px-1 py-2", chip(selected))}
                >
                  <span className="text-[0.625rem] font-bold tracking-[0.12em]">{parts.headline}</span>
                  <span className="font-display text-xl leading-none tabular-nums">{parts.day}</span>
                  <span className="text-[0.6875rem] font-medium opacity-80">{parts.month}</span>
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => {
                const el = moreDateRef.current
                if (!el) return
                if (typeof el.showPicker === "function") el.showPicker()
                else el.click()
              }}
              className={cn(
                "flex min-h-[4.25rem] flex-col items-center justify-center gap-1 px-1 py-2",
                chip(customDate),
              )}
            >
              <Calendar className="size-4 text-brand-secondary/85" strokeWidth={2} />
              <span className="text-center text-[0.6875rem] font-semibold leading-tight">More dates</span>
            </button>
          </div>
          <input
            ref={moreDateRef}
            type="date"
            min={today}
            max={maxDate}
            value={form.reservedDate}
            onChange={(e) => set("reservedDate")(e.target.value)}
            className="sr-only"
            tabIndex={-1}
            aria-label="Choose another date"
          />
          {errors.reservedDate ? <p className="mt-2 text-sm text-destructive">{errors.reservedDate}</p> : null}
          {customDate ? (
            <p className="mt-2 text-sm text-ink-soft">
              Selected:{" "}
              <span className="font-medium text-brand-secondary">
                {dateCardParts(form.reservedDate, today, settings.timezone).month}{" "}
                {dateCardParts(form.reservedDate, today, settings.timezone).day}
              </span>
            </p>
          ) : null}
        </fieldset>

        <fieldset className="mt-7">
          <legend className="eyebrow text-brand-secondary/55">Preferred time</legend>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{hoursNote}</p>
          {noSlots ? (
            <p className="mt-3 text-sm text-ink-soft">No times left on this day — try another date.</p>
          ) : (
            <div className="mt-3 space-y-4">
              {slotGroups.map((group) => (
                <div key={group.id}>
                  <p className="text-[0.6875rem] font-bold tracking-[0.14em] text-brand-secondary/50 uppercase">
                    {group.label}
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4" role="radiogroup" aria-label={group.label}>
                    {group.slots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        role="radio"
                        aria-checked={form.reservedTime === slot}
                        onClick={() => set("reservedTime")(slot)}
                        className={cn("h-10 px-1 text-sm", chip(form.reservedTime === slot))}
                      >
                        {formatSlotLabel(slot, settings.locale)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          {errors.reservedTime ? <p className="mt-2 text-sm text-destructive">{errors.reservedTime}</p> : null}
        </fieldset>

        <fieldset className="mt-7">
          <legend className="sr-only">Guests</legend>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow text-brand-secondary/55">Guests</p>
              <p className="mt-1 text-sm text-ink-soft">Including yourself</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={partyIndex <= 0}
                onClick={() => set("partySize")(PARTY_SIZES[partyIndex - 1])}
                className={cn("size-10 rounded-sm border-brand-secondary/30 shadow-none", "text-brand-secondary hover:bg-brand-secondary/10")}
                aria-label="Fewer guests"
              >
                <Minus className="size-4" />
              </Button>
              <span className="grid min-w-12 place-items-center font-display text-2xl tabular-nums text-brand-secondary">
                {form.partySize}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={partyIndex >= PARTY_SIZES.length - 1}
                onClick={() => set("partySize")(PARTY_SIZES[partyIndex + 1])}
                className={cn("size-10 rounded-sm border-brand-secondary/30 shadow-none", "text-brand-secondary hover:bg-brand-secondary/10")}
                aria-label="More guests"
              >
                <Plus className="size-4" />
              </Button>
            </div>
          </div>
          {errors.partySize ? <p className="mt-2 text-sm text-destructive">{errors.partySize}</p> : null}
        </fieldset>

        <fieldset className="mt-7 border-t border-brand-secondary/15 pt-7">
          <legend className="eyebrow text-brand-secondary/55">Contact</legend>
          <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
            <FormField label="Name" error={errors.customerName} htmlFor="f-customerName">
              <Input
                id="f-customerName"
                name="customerName"
                autoComplete="name"
                value={form.customerName}
                onChange={(e) => set("customerName")(e.target.value)}
                aria-invalid={!!errors.customerName}
                className={cn(FIELD_INPUT, errors.customerName && "ring-2 ring-destructive")}
              />
            </FormField>
            <FormField label="Phone" error={errors.phone} htmlFor="f-phone">
              <Input
                id="f-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={(e) => set("phone")(e.target.value)}
                aria-invalid={!!errors.phone}
                className={cn(FIELD_INPUT, errors.phone && "ring-2 ring-destructive")}
              />
            </FormField>
          </div>
        </fieldset>

        {formError ? (
          <p
            role="alert"
            className="mt-5 rounded-sm bg-destructive/15 px-4 py-3 text-sm font-medium text-[#ffc9c4] ring-1 ring-destructive/35"
          >
            {formError}
          </p>
        ) : null}

        <Button
          type="submit"
          disabled={pending || noSlots || !form.reservedTime}
          className="mt-6 h-12 w-full rounded-sm bg-brand-secondary text-[0.9375rem] font-semibold text-brand-primary hover:bg-brand-secondary/95 disabled:opacity-40"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          {mode === "demo" ? "Send demo request" : "Request reservation"}
        </Button>
      </form>
    </DialogContent>
  )
}

function FormField({
  label,
  error,
  htmlFor,
  className,
  children,
}: {
  label: string
  error?: string
  htmlFor: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor} className="font-medium text-brand-secondary">
        {label}
      </Label>
      {children}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}