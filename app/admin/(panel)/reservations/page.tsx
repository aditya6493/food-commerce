"use client"

import { withAdminData } from "@/components/admin/admin-shell"
import { useMemo, useState } from "react"
import { RefreshCw, Search } from "lucide-react"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { useAdmin, useAdminData } from "@/components/admin/admin-provider"
import { ReservationDetail, ReservationRow } from "@/components/admin/reservation-parts"
import { useMediaQuery } from "@/hooks/use-media-query"
import type { ReservationStatus, TableReservation } from "@/lib/types"
import { cn } from "@/lib/utils"

const FILTERS: { id: string; label: string; match: (s: ReservationStatus) => boolean }[] = [
  { id: "active", label: "Active", match: (s) => s === "new" || s === "confirmed" },
  { id: "new", label: "New", match: (s) => s === "new" },
  { id: "confirmed", label: "Confirmed", match: (s) => s === "confirmed" },
  { id: "completed", label: "Completed", match: (s) => s === "completed" },
  { id: "cancelled", label: "Cancelled", match: (s) => s === "cancelled" },
  { id: "all", label: "All", match: () => true },
]

function ReservationsPage() {
  const { settings, reservations } = useAdminData()
  const { refreshReservations, lastReservationCheck, mode } = useAdmin()
  const wide = useMediaQuery("(min-width: 1024px)")
  const [filter, setFilter] = useState("active")
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const visible = useMemo(() => {
    const f = FILTERS.find((x) => x.id === filter)!
    const q = query.trim().toLowerCase()
    return reservations
      .filter((r) => f.match(r.status))
      .filter(
        (r) =>
          !q ||
          r.number.toLowerCase().includes(q) ||
          r.customerName.toLowerCase().includes(q) ||
          r.phone.includes(q),
      )
      .sort((a, b) =>
        filter === "active" || filter === "new" || filter === "confirmed"
          ? a.reservedDate.localeCompare(b.reservedDate) || a.reservedTime.localeCompare(b.reservedTime)
          : b.createdAt.localeCompare(a.createdAt),
      )
  }, [reservations, filter, query])

  const selected: TableReservation | null =
    reservations.find((r) => r.id === selectedId) ?? (wide ? visible[0] ?? null : null)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Reservations</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {mode === "live"
              ? `Checks for new requests every 20 seconds${lastReservationCheck ? ` · last ${lastReservationCheck.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : ""}`
              : "Demo table requests from the website in this browser appear here instantly."}
          </p>
        </div>
        <button
          type="button"
          onClick={async () => {
            setRefreshing(true)
            await refreshReservations()
            setRefreshing(false)
          }}
          className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium ring-1 ring-ink/15 hover:bg-ink/5"
        >
          <RefreshCw className={cn("size-4", refreshing && "animate-spin")} />
          Refresh
        </button>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Filter reservations">
          {FILTERS.map((f) => {
            const count = reservations.filter((r) => f.match(r.status)).length
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-2 text-sm font-medium transition",
                  filter === f.id ? "bg-ink text-paper" : "bg-paper text-ink ring-1 ring-ink/10 hover:ring-ink/20",
                )}
              >
                {f.label}
                <span className="tabular ml-1.5 text-xs opacity-70">{count}</span>
              </button>
            )
          })}
        </div>
        <label className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            placeholder="Name, phone, or #"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-10 w-full rounded-full bg-paper pr-3 pl-9 text-sm ring-1 ring-ink/10 placeholder:text-ink-soft focus:ring-2 focus:ring-ink focus:outline-none"
          />
        </label>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-6">
        <div className="flex flex-col gap-2">
          {visible.length === 0 ? (
            <p className="rounded-2xl bg-paper p-8 text-center text-sm text-ink-soft ring-1 ring-ink/8">
              No reservations in this view.
            </p>
          ) : (
            visible.map((r) => (
              <ReservationRow
                key={r.id}
                reservation={r}
                selected={selected?.id === r.id}
                onSelect={() => setSelectedId(r.id)}
              />
            ))
          )}
        </div>

        {wide ? (
          <div className="sticky top-6 self-start min-h-[24rem] rounded-2xl bg-paper p-6 ring-1 ring-ink/8">
            {selected ? <ReservationDetail reservation={selected} settings={settings} /> : <PickDetail />}
          </div>
        ) : null}
      </div>

      {!wide ? (
        <Sheet open={!!selectedId} onOpenChange={(open) => !open && setSelectedId(null)}>
          <SheetContent side="bottom" className="max-h-[92svh] gap-0 overflow-y-auto rounded-t-3xl border-0 bg-paper px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <SheetTitle className="sr-only">Reservation details</SheetTitle>
            {selectedId && reservations.find((r) => r.id === selectedId) ? (
              <ReservationDetail reservation={reservations.find((r) => r.id === selectedId)!} settings={settings} />
            ) : null}
          </SheetContent>
        </Sheet>
      ) : null}
    </div>
  )
}

function PickDetail() {
  return <p className="text-sm text-ink-soft">Select a reservation to see details and update its status.</p>
}

export default withAdminData(ReservationsPage)