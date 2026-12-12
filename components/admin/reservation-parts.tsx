"use client"

import { useState } from "react"
import { Clock, Loader2, Mail, MessageSquareText, Phone, Store, Users } from "lucide-react"
import { LOCATION_LABELS } from "@/lib/reservation-labels"
import { primaryReservationNext, RESERVATION_NEXT, RESERVATION_STATUS_LABELS } from "@/lib/reservation-status"
import type { ReservationStatus, Settings, TableReservation } from "@/lib/types"
import { useAdmin } from "./admin-provider"
import { cn } from "@/lib/utils"
import { timeAgo, useNow } from "./order-parts"

export const RESERVATION_STATUS_STYLES: Record<ReservationStatus, string> = {
  new: "bg-brand text-primary-foreground",
  confirmed: "bg-[#d8ecd9] text-[#24602f]",
  completed: "bg-ink/8 text-ink-soft",
  cancelled: "bg-ink/5 text-ink-soft line-through",
}

const ACTION_LABELS: Partial<Record<ReservationStatus, string>> = {
  confirmed: "Confirm",
  completed: "Mark completed",
}

export function ReservationStatusBadge({ status, className }: { status: ReservationStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold",
        RESERVATION_STATUS_STYLES[status],
        className,
      )}
    >
      {RESERVATION_STATUS_LABELS[status]}
    </span>
  )
}

export function ReservationRow({
  reservation,
  selected,
  onSelect,
}: {
  reservation: TableReservation
  selected?: boolean
  onSelect: () => void
}) {
  const now = useNow()
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "w-full rounded-2xl bg-paper p-4 text-left ring-1 transition",
        selected ? "ring-2 ring-ink" : "ring-ink/8 hover:ring-ink/20",
        reservation.status === "new" && !selected && "ring-brand/40",
      )}
    >
      <div className="flex items-center gap-2">
        <span className="tabular font-semibold">#{reservation.number}</span>
        <ReservationStatusBadge status={reservation.status} />
        <span className="ml-auto text-xs text-ink-soft">{timeAgo(reservation.createdAt, now)}</span>
      </div>
      <div className="mt-2.5 flex items-center gap-2 text-[0.9375rem]">
        <Store className="size-4 text-ink-soft" />
        <span className="truncate font-medium">{reservation.customerName}</span>
        <span className="ml-auto shrink-0 text-sm text-ink-soft">{LOCATION_LABELS[reservation.location]}</span>
      </div>
      <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-ink-soft">
        <Users className="size-3.5" />
        {reservation.partySize} {reservation.partySize === 1 ? "guest" : "guests"}
      </p>
      <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-ink">
        <Clock className="size-3.5" />
        {reservation.reservedDate} · {reservation.reservedTime}
      </p>
    </button>
  )
}

export function ReservationDetail({ reservation }: { reservation: TableReservation; settings: Settings }) {
  const { setReservationStatus } = useAdmin()
  const [busy, setBusy] = useState<ReservationStatus | null>(null)
  const primary = primaryReservationNext(reservation.status)

  const act = async (status: ReservationStatus) => {
    setBusy(status)
    await setReservationStatus(reservation, status)
    setBusy(null)
  }

  return (
    <div className="flex h-full flex-col">
      <ReservationHeader reservation={reservation} />

      <dl className="mt-6 space-y-4 text-sm">
        <Row icon={Store} label="Location" value={LOCATION_LABELS[reservation.location]} />
        <Row
          icon={Clock}
          label="When"
          value={`${reservation.reservedDate} at ${reservation.reservedTime}`}
        />
        <Row icon={Users} label="Party" value={`${reservation.partySize} guests`} />
        <Row icon={Phone} label="Phone" value={reservation.phone} href={`tel:${reservation.phone.replace(/\s/g, "")}`} />
        {reservation.email ? (
          <Row icon={Mail} label="Email" value={reservation.email} href={`mailto:${reservation.email}`} />
        ) : null}
        {reservation.notes ? <Row icon={MessageSquareText} label="Notes" value={reservation.notes} /> : null}
      </dl>

      <div className="mt-auto flex flex-wrap gap-2 border-t border-line pt-6">
        {primary ? (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => void act(primary)}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-paper"
          >
            {busy === primary ? <Loader2 className="size-4 animate-spin" /> : null}
            {ACTION_LABELS[primary] ?? RESERVATION_STATUS_LABELS[primary]}
          </button>
        ) : null}
        {RESERVATION_NEXT[reservation.status].includes("cancelled") ? (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => void act("cancelled")}
            className="inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-medium ring-1 ring-ink/15 hover:bg-ink/5"
          >
            {busy === "cancelled" ? <Loader2 className="size-4 animate-spin" /> : null}
            Cancel
          </button>
        ) : null}
      </div>
    </div>
  )
}

function ReservationHeader({ reservation }: { reservation: TableReservation }) {
  return (
    <div>
      <p className="tabular text-sm text-ink-soft">Reservation #{reservation.number}</p>
      <h2 className="mt-1 font-display text-2xl">{reservation.customerName}</h2>
      <ReservationStatusBadge status={reservation.status} className="mt-3" />
    </div>
  )
}

function Row({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof Phone
  label: string
  value: string
  href?: string
}) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-ink-soft" />
      <div className="min-w-0">
        <dt className="text-xs font-medium tracking-wide text-ink-soft uppercase">{label}</dt>
        <dd className="mt-0.5 font-medium">
          {href ? (
            <a href={href} className="text-ink underline-offset-2 hover:underline">
              {value}
            </a>
          ) : (
            value
          )}
        </dd>
      </div>
    </div>
  )
}