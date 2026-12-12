"use client"

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import { ReserveTableDialog } from "@/components/site/reserve-table-dialog"
import { RESERVE_HASH } from "@/lib/site-links"

type Ctx = { openReserve: () => void }
const ReserveTableContext = createContext<Ctx | null>(null)

function reserveHashActive() {
  return typeof window !== "undefined" && window.location.hash === RESERVE_HASH
}

function setReserveHash(active: boolean) {
  const url = new URL(window.location.href)
  if (active) {
    if (url.hash !== RESERVE_HASH) {
      url.hash = RESERVE_HASH.slice(1)
      window.history.pushState(null, "", url)
    }
  } else if (url.hash === RESERVE_HASH) {
    url.hash = ""
    window.history.replaceState(null, "", `${url.pathname}${url.search}`)
  }
}

export function ReserveTableProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)

  const syncFromHash = useCallback(() => {
    setOpen(reserveHashActive())
  }, [])

  useEffect(() => {
    syncFromHash()
    window.addEventListener("hashchange", syncFromHash)
    return () => window.removeEventListener("hashchange", syncFromHash)
  }, [syncFromHash])

  const openReserve = useCallback(() => {
    setOpen(true)
    setReserveHash(true)
  }, [])

  const onOpenChange = useCallback((next: boolean) => {
    setOpen(next)
    if (!next) setReserveHash(false)
    else setReserveHash(true)
  }, [])

  return (
    <ReserveTableContext value={{ openReserve }}>
      {children}
      <ReserveTableDialog open={open} onOpenChange={onOpenChange} />
    </ReserveTableContext>
  )
}

export function useReserveTable() {
  const ctx = useContext(ReserveTableContext)
  if (!ctx) throw new Error("useReserveTable must be used inside <ReserveTableProvider>")
  return ctx
}