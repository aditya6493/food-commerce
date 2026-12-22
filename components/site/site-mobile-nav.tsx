"use client"

import type { MouseEvent, ReactNode } from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { CalendarCheck, Home, Navigation, Phone, UtensilsCrossed } from "lucide-react"
import { useStore } from "@/components/providers/store-provider"
import { outletCalls, outletDirections, SITE_PATHS } from "@/lib/site-links"
import { cn } from "@/lib/utils"

const DOCK_H = "4.25rem"
const DOCK_SCROLL_DELTA = 10
const DOCK_SHOW_NEAR_TOP = 72

type SectionId = "plates" | "combos" | "menu" | "visit" | "book"

const MENU_SECTIONS = new Set<SectionId>(["plates", "combos", "menu"])

function scrollToSection(id: SectionId) {
  const el = document.getElementById(id)
  if (!el) return false
  el.scrollIntoView({ behavior: "smooth", block: "start" })
  const next = `/#${id}`
  if (window.location.hash !== next) {
    window.history.pushState(null, "", next)
    window.dispatchEvent(new HashChangeEvent("hashchange"))
  }
  return true
}

function NavItem({
  label,
  active,
  href,
  external,
  disabled,
  onClick,
  ariaLabel,
  children,
}: {
  label: string
  active?: boolean
  href?: string
  external?: boolean
  disabled?: boolean
  onClick?: (e: MouseEvent) => void
  ariaLabel?: string
  children: ReactNode
}) {
  const inner = (
    <>
      <span
        className={cn(
          "grid size-10 place-items-center rounded-xl transition-colors",
          active
            ? "bg-brand-secondary text-brand-primary shadow-[0_6px_16px_-8px_rgb(0_0_0_/_0.35)]"
            : "text-brand-secondary/55",
          disabled && "opacity-40",
        )}
      >
        {children}
      </span>
      <span
        className={cn(
          "truncate text-[0.625rem] font-bold tracking-[0.06em] uppercase",
          active ? "text-brand-secondary" : "text-brand-secondary/50",
          disabled && "opacity-40",
        )}
      >
        {label}
      </span>
    </>
  )

  const className = cn(
    "flex min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 py-2 transition active:scale-[0.97]",
    disabled && "pointer-events-none",
  )

  if (href && !disabled) {
    if (external || href.startsWith("tel:")) {
      return (
        <a
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className={className}
          onClick={onClick}
        >
          {inner}
        </a>
      )
    }
    return (
      <Link href={href} aria-current={active ? "page" : undefined} className={className} onClick={onClick}>
        {inner}
      </Link>
    )
  }

  return (
    <button type="button" disabled={disabled} onClick={onClick} className={className} aria-label={ariaLabel ?? label}>
      {inner}
    </button>
  )
}

function NavOutletSheet({
  open,
  onClose,
  ariaLabel,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  ariaLabel: string
  title: string
  children: ReactNode
}) {
  if (!open) return null
  return (
    <>
      <button
        type="button"
        aria-label="Close"
        className="pointer-events-auto fixed inset-0 z-30 bg-black/40"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-label={ariaLabel}
        className="pointer-events-auto absolute inset-x-0 bottom-[calc(100%+0.5rem)] z-50 px-1"
      >
        <div className="overflow-hidden rounded-2xl border border-brand-secondary/15 bg-brand-primary/98 p-2 shadow-[0_16px_48px_-20px_rgb(0_0_0_/_0.55)] ring-1 ring-brand-secondary/12 backdrop-blur-md">
          <p className="px-2.5 pt-1 pb-2 text-[0.5625rem] font-bold tracking-[0.2em] text-brand-secondary/45 uppercase">
            {title}
          </p>
          <ul className="flex flex-col gap-1">{children}</ul>
        </div>
      </div>
    </>
  )
}

/** Fixed bottom nav on phones — Home, Menu, directions, reserve, call. */
export function SiteMobileNav() {
  const pathname = usePathname()
  const router = useRouter()
  const { settings } = useStore()
  const onHome = pathname === "/"
  const calls = outletCalls(settings)
  const directions = outletDirections(settings)
  const singleCall = calls.length === 1 ? calls[0] : null
  const multiCalls = calls.length > 1
  const singleDirection = directions.length === 1 ? directions[0] : null
  const multiDirections = directions.length > 1

  const [hash, setHash] = useState("")
  const [visibleSection, setVisibleSection] = useState<SectionId | null>(null)
  const [directionsOpen, setDirectionsOpen] = useState(false)
  const [callsOpen, setCallsOpen] = useState(false)
  const [dockVisible, setDockVisible] = useState(true)
  const lastScrollY = useRef(0)
  const dockVisibleRef = useRef(true)
  const dockScrollFrame = useRef(0)

  useEffect(() => {
    dockVisibleRef.current = dockVisible
  }, [dockVisible])

  useEffect(() => {
    lastScrollY.current = window.scrollY
    const applyDock = (next: boolean) => {
      if (next === dockVisibleRef.current) return
      dockVisibleRef.current = next
      setDockVisible(next)
    }
    const onScroll = () => {
      if (dockScrollFrame.current) return
      dockScrollFrame.current = requestAnimationFrame(() => {
        dockScrollFrame.current = 0
        const y = window.scrollY
        if (directionsOpen || callsOpen) {
          applyDock(true)
          lastScrollY.current = y
          return
        }
        if (y <= DOCK_SHOW_NEAR_TOP) {
          applyDock(true)
        } else {
          const delta = y - lastScrollY.current
          if (delta > DOCK_SCROLL_DELTA) applyDock(false)
          else if (delta < -DOCK_SCROLL_DELTA) applyDock(true)
        }
        lastScrollY.current = y
      })
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      if (dockScrollFrame.current) cancelAnimationFrame(dockScrollFrame.current)
    }
  }, [callsOpen, directionsOpen, pathname])

  useEffect(() => {
    const read = () => setHash(window.location.hash)
    read()
    window.addEventListener("hashchange", read)
    return () => window.removeEventListener("hashchange", read)
  }, [pathname])

  useEffect(() => {
    setDirectionsOpen(false)
    setCallsOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!onHome) {
      setVisibleSection(null)
      return
    }
    const plates = document.getElementById("plates")
    const combos = document.getElementById("combos")
    const menu = document.getElementById("menu")
    const visit = document.getElementById("visit")
    const book = document.getElementById("book")
    if (!plates && !combos && !menu && !visit && !book) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        const top = visible[0]?.target.id
        if (
          top === "plates" ||
          top === "combos" ||
          top === "menu" ||
          top === "visit" ||
          top === "book"
        ) {
          setVisibleSection(top)
        } else if (!visible.length) setVisibleSection(null)
      },
      { rootMargin: "-45% 0px -40% 0px", threshold: [0, 0.15, 0.4] },
    )

    if (plates) observer.observe(plates)
    if (combos) observer.observe(combos)
    if (menu) observer.observe(menu)
    if (visit) observer.observe(visit)
    if (book) observer.observe(book)
    return () => observer.disconnect()
  }, [onHome, pathname])

  const hashScrollRef = useRef("")

  useEffect(() => {
    if (!onHome || typeof window === "undefined") return
    const id = window.location.hash.replace("#", "")
    if (id !== "plates" && id !== "combos" && id !== "menu" && id !== "visit" && id !== "book") return
    if (hashScrollRef.current === id) return
    hashScrollRef.current = id
    requestAnimationFrame(() => scrollToSection(id as SectionId))
  }, [onHome, pathname, hash])

  const goToSection = useCallback(
    (e: MouseEvent, section: SectionId) => {
      if (onHome) {
        e.preventDefault()
        scrollToSection(section)
        return
      }
      router.push(`/#${section}`)
    },
    [onHome, router],
  )

  const bookActive = onHome && (hash === "#book" || visibleSection === "book")

  const inMenuFlow =
    hash === "#plates" ||
    hash === "#combos" ||
    hash === "#menu" ||
    (visibleSection !== null && MENU_SECTIONS.has(visibleSection))

  const homeActive =
    onHome &&
    !inMenuFlow &&
    hash !== "#visit" &&
    hash !== "#book" &&
    hash !== "#reserve" &&
    visibleSection !== "visit" &&
    visibleSection !== "book"
  const menuActive = onHome && inMenuFlow
  const visitActive = onHome && directions.length === 0 && (hash === "#visit" || visibleSection === "visit")
  const callActive = callsOpen
  const goActive = visitActive || directionsOpen

  useEffect(() => {
    if (!directionsOpen && !callsOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDirectionsOpen(false)
        setCallsOpen(false)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [callsOpen, directionsOpen])

  const onGoClick = useCallback(
    (e: MouseEvent) => {
      if (multiDirections) {
        e.preventDefault()
        setCallsOpen(false)
        setDirectionsOpen((open) => !open)
        return
      }
      if (directions.length === 0) {
        goToSection(e, "visit")
      }
    },
    [directions.length, goToSection, multiDirections],
  )

  const onCallClick = useCallback(
    (e: MouseEvent) => {
      if (multiCalls) {
        e.preventDefault()
        setDirectionsOpen(false)
        setCallsOpen((open) => !open)
      }
    },
    [multiCalls],
  )

  const onBookClick = useCallback(
    (e: MouseEvent) => {
      if (onHome && bookActive) {
        e.preventDefault()
        window.location.reload()
        return
      }
      goToSection(e, "book")
    },
    [bookActive, goToSection, onHome],
  )

  if (pathname === "/checkout") return null

  return (
    <>
      <div
        aria-hidden
        className={cn(
          "lg:hidden transition-[height] duration-300 ease-out motion-reduce:transition-none",
          dockVisible ? "h-[calc(4.25rem+1rem+env(safe-area-inset-bottom))]" : "h-0",
        )}
      />
      <div
        className={cn(
          "pointer-events-none fixed inset-x-0 bottom-0 z-40 will-change-transform [transform:translateZ(0)] lg:hidden transition-transform duration-300 ease-out motion-reduce:transition-none",
          !dockVisible && "translate-y-[calc(100%+1rem)] motion-reduce:translate-y-0",
        )}
      >
        <div className="relative px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-3">
        <NavOutletSheet
          open={directionsOpen && multiDirections}
          onClose={() => setDirectionsOpen(false)}
          ariaLabel="Choose a location for directions"
          title="Directions"
        >
          {directions.map((outlet) => (
            <li key={outlet.label}>
              <a
                href={outlet.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-brand-secondary transition active:bg-brand-secondary/10"
                onClick={() => setDirectionsOpen(false)}
              >
                <span className="min-w-0 flex-1 text-left text-[0.9375rem] font-semibold leading-tight">{outlet.label}</span>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-secondary text-brand-primary">
                  <Navigation className="size-4" strokeWidth={2.35} aria-hidden />
                </span>
              </a>
            </li>
          ))}
        </NavOutletSheet>
        <NavOutletSheet
          open={callsOpen && multiCalls}
          onClose={() => setCallsOpen(false)}
          ariaLabel="Choose a location to call"
          title="Call"
        >
          {calls.map((outlet) => (
            <li key={outlet.label}>
              <a
                href={outlet.href}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-brand-secondary transition active:bg-brand-secondary/10"
                onClick={() => setCallsOpen(false)}
              >
                <span className="min-w-0 flex-1 text-left">
                  <span className="block text-[0.9375rem] font-semibold leading-tight">{outlet.label}</span>
                  <span className="mt-0.5 block text-[0.75rem] text-brand-secondary/62">{outlet.phoneDisplay}</span>
                </span>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-secondary text-brand-primary">
                  <Phone className="size-4" strokeWidth={2.35} aria-hidden />
                </span>
              </a>
            </li>
          ))}
        </NavOutletSheet>
        <nav
          aria-label="Site"
          className="pointer-events-auto grid grid-cols-5 rounded-2xl border border-brand-secondary/12 bg-brand-primary/97 text-brand-secondary shadow-[0_12px_44px_-16px_rgb(0_0_0_/_0.45)] ring-1 ring-brand-secondary/15 backdrop-blur-md"
          style={{ minHeight: DOCK_H }}
        >
          <NavItem label="Home" href="/" active={homeActive} onClick={onHome ? (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); window.history.pushState(null, "", "/"); setHash(""); } : undefined}>
            <Home className="size-[1.125rem]" strokeWidth={homeActive ? 2.35 : 2} />
          </NavItem>
          <NavItem label="Book" href={SITE_PATHS.book} active={bookActive} onClick={onBookClick}>
            <CalendarCheck className="size-[1.125rem]" strokeWidth={bookActive ? 2.35 : 2} />
          </NavItem>
          <NavItem label="Menu" href={SITE_PATHS.menu} active={menuActive} onClick={(e) => goToSection(e, "menu")}>
            <UtensilsCrossed className="size-[1.125rem]" strokeWidth={menuActive ? 2.35 : 2} />
          </NavItem>
          <NavItem
            label="Call"
            href={multiCalls ? undefined : singleCall?.href}
            disabled={calls.length === 0}
            active={callActive}
            onClick={multiCalls ? onCallClick : undefined}
            ariaLabel={multiCalls ? "Choose location to call" : undefined}
          >
            <Phone className="size-[1.125rem]" strokeWidth={callActive ? 2.35 : 2} />
          </NavItem>
          <NavItem
            label="Go"
            href={multiDirections ? undefined : singleDirection?.href ?? SITE_PATHS.visit}
            external={Boolean(singleDirection)}
            active={goActive}
            onClick={multiDirections || directions.length === 0 ? onGoClick : undefined}
            ariaLabel={multiDirections ? "Choose location for directions" : undefined}
          >
            <Navigation className="size-[1.125rem]" strokeWidth={goActive ? 2.35 : 2} />
          </NavItem>
        </nav>
        </div>
      </div>
    </>
  )
}