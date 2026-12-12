"use client"

import {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { DishDialog } from "@/components/site/dish-dialog"
import { dishPath } from "@/lib/site-links"
import { useStore } from "./store-provider"

type Ctx = { openDish: (dishId: string) => void }
const DishDialogContext = createContext<Ctx | null>(null)

/** Reads `?dish=` — must suspend; kept separate so the rest of the tree always has context. */
function DishQuerySync({
  dishes,
  setDishId,
  setOpen,
}: {
  dishes: ReturnType<typeof useStore>["dishes"]
  setDishId: (id: string | null) => void
  setOpen: (open: boolean) => void
}) {
  const searchParams = useSearchParams()
  const dishParam = searchParams.get("dish")

  useEffect(() => {
    if (!dishParam) {
      setOpen(false)
      setDishId(null)
      return
    }
    const found = dishes.find((d) => d.id === dishParam)
    if (found) {
      setDishId(dishParam)
      setOpen(true)
    }
  }, [dishParam, dishes, setDishId, setOpen])

  return null
}

export function DishDialogProvider({ children }: { children: ReactNode }) {
  const { dishes } = useStore()
  const router = useRouter()
  const pathname = usePathname()

  const [dishId, setDishId] = useState<string | null>(null)
  const [open, setOpen] = useState(false)

  const clearDishFromUrl = useCallback(() => {
    if (typeof window === "undefined") return
    const url = new URL(window.location.href)
    if (!url.searchParams.has("dish")) return
    url.searchParams.delete("dish")
    const q = url.searchParams.toString()
    router.replace(q ? `${url.pathname}?${q}` : url.pathname, { scroll: false })
  }, [router])

  const onOpenChange = useCallback(
    (next: boolean) => {
      setOpen(next)
      if (!next) {
        setDishId(null)
        clearDishFromUrl()
      }
    },
    [clearDishFromUrl],
  )

  const openDish = useCallback(
    (id: string) => {
      if (!dishes.some((d) => d.id === id)) return
      router.replace(dishPath(id, pathname), { scroll: false })
    },
    [dishes, pathname, router],
  )

  const dish = useMemo(() => dishes.find((d) => d.id === dishId) ?? null, [dishes, dishId])

  return (
    <DishDialogContext value={{ openDish }}>
      {children}
      <Suspense fallback={null}>
        <DishQuerySync dishes={dishes} setDishId={setDishId} setOpen={setOpen} />
      </Suspense>
      <DishDialog dish={dish} open={open && !!dish} onOpenChange={onOpenChange} />
    </DishDialogContext>
  )
}

export function useDishDialog() {
  const ctx = useContext(DishDialogContext)
  if (!ctx) throw new Error("useDishDialog must be used inside <DishDialogProvider>")
  return ctx
}