"use client"

import type { MouseEvent, ReactNode } from "react"
import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { CalendarCheck, Home, Navigation, Phone, UtensilsCrossed } from "lucide-react"
import { useStore } from "@/components/providers/store-provider"
import { directionsHref, SITE_PATHS, telHref } from "@/lib/site-links"
import { cn } from "@/lib/utils"

const DOCK_H = "4.25rem"

type SectionId = "menu" | "visit"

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
    if (external) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>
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

/** Fixed bottom nav on phones — Home, Menu, directions, reserve, call. */
export function SiteMobileNav() {
  const pathname = usePathname()
  const router = useRouter()
  const { settings } = useStore()
  const onHome = pathname === "/"
  const callUrl = telHref(settings.phone)
  const hasMaps = Boolean(settings.mapUrl)
  const directionsUrl = directionsHref(settings.mapUrl)

  const [hash, setHash] = useState("")
  const [visibleSection, setVisibleSection] = useState<SectionId | null>(null)

  useEffect(() => {
    const read = () => setHash(window.location.hash)
    read()
    window.addEventListener("hashchange", read)
    return () => window.removeEventListener("hashchange", read)
  }, [pathname])

  useEffect(() => {
    if (!onHome) {
      setVisibleSection(null)
      return
    }
    const menu = document.getElementById("menu")
    const visit = document.getElementById("visit")
    if (!menu && !visit) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        const top = visible[0]?.target.id
        if (top === "menu" || top === "visit") setVisibleSection(top)
        else if (!visible.length) setVisibleSection(null)
      },
      { rootMargin: "-45% 0px -40% 0px", threshold: [0, 0.15, 0.4] },
    )

    if (menu) observer.observe(menu)
    if (visit) observer.observe(visit)
    return () => observer.disconnect()
  }, [onHome, pathname])

  useEffect(() => {
    if (!onHome || typeof window === "undefined") return
    const id = window.location.hash.replace("#", "")
    if (id === "menu" || id === "visit") {
      requestAnimationFrame(() => scrollToSection(id))
    }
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

  const homeActive =
    onHome &&
    hash !== "#menu" &&
    hash !== "#visit" &&
    hash !== "#reserve" &&
    visibleSection !== "menu" &&
    visibleSection !== "visit"
  const menuActive = onHome && (hash === "#menu" || visibleSection === "menu")
  const visitActive = onHome && !hasMaps && (hash === "#visit" || visibleSection === "visit")

  if (pathname === "/checkout") return null

  return (
    <>
      <div aria-hidden className="h-[calc(4.25rem+1rem+env(safe-area-inset-bottom))] lg:hidden" />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-3 lg:hidden">
        <nav
          aria-label="Site"
          className="pointer-events-auto grid grid-cols-5 rounded-2xl border border-brand-secondary/12 bg-brand-primary/97 text-brand-secondary shadow-[0_12px_44px_-16px_rgb(0_0_0_/_0.45)] ring-1 ring-brand-secondary/15 backdrop-blur-md"
          style={{ minHeight: DOCK_H }}
        >
          <NavItem label="Home" href="/" active={homeActive} onClick={onHome ? (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); window.history.pushState(null, "", "/"); setHash(""); } : undefined}>
            <Home className="size-[1.125rem]" strokeWidth={homeActive ? 2.35 : 2} />
          </NavItem>
          <NavItem label="Menu" href={SITE_PATHS.menu} active={menuActive} onClick={(e) => goToSection(e, "menu")}>
            <UtensilsCrossed className="size-[1.125rem]" strokeWidth={menuActive ? 2.35 : 2} />
          </NavItem>
          <NavItem label="Book" href={SITE_PATHS.reserve}>
            <CalendarCheck className="size-[1.125rem]" strokeWidth={2} />
          </NavItem>
          <NavItem label="Call" href={callUrl} disabled={!callUrl}>
            <Phone className="size-[1.125rem]" strokeWidth={2} />
          </NavItem>
          <NavItem
            label="Go"
            href={directionsUrl}
            external={hasMaps}
            active={visitActive}
            onClick={!hasMaps ? (e) => goToSection(e, "visit") : undefined}
          >
            <Navigation className="size-[1.125rem]" strokeWidth={visitActive ? 2.35 : 2} />
          </NavItem>
        </nav>
      </div>
    </>
  )
}