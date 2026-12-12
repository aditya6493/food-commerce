import type { ReservationStatus } from "./types"

export const RESERVATION_NEXT: Record<ReservationStatus, ReservationStatus[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
}

export function canTransitionReservation(from: ReservationStatus, to: ReservationStatus): boolean {
  return RESERVATION_NEXT[from].includes(to)
}

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  new: "New",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  completed: "Completed",
}

export function primaryReservationNext(status: ReservationStatus): ReservationStatus | null {
  return RESERVATION_NEXT[status].find((s) => s !== "cancelled") ?? null
}

export const ACTIVE_RESERVATION_STATUSES: ReservationStatus[] = ["new", "confirmed"]