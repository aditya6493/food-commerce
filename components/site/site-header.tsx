"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useState } from "react"
import { Menu, ShoppingBag, X } from "lucide-react"
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { useCart } from "@/components/providers/cart-provider"
import { useStore } from "@/components/providers/store-provider"
import { OpenStatus } from "./open-status"
import { isDefaultLogoUrl } from "@/lib/brand"
import { IsmailBiryaniLogo } from "@/components/site/ismail-biryani-logo"
import { PromoStrip } from "@/components/site/promo-strip"
import { SITE_PATHS } from "@/lib/site-links"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: SITE_PATHS.plates, label: "Ismail Specials" },
  { href: SITE_PATHS.combos, label: "Ismail Combos" },
  { href: SITE_PATHS.menu, label: "Ismail Menu" },
  { href: SITE_PATHS.story, label: "Ismail Story" },
  { href: SITE_PATHS.visit, label: "Visit Ismail" },
]

const MOBILE_MENU_PANEL =
  "bg-brand-secondary text-brand-primary [--ink:var(--brand-primary)] [--ink-soft:color-mix(in_oklab,var(--brand-primary)_42%,#6b7280)] [--line:rgb(19_41_75_/_0.14)] [--paper:var(--brand-secondary)] [--bone:var(--brand-primary)] [--brand:#b5453a]"

export function Wordmark({
  className,
  onSecondary = false,
}: {
  className?: string
  onSecondary?: boolean
}) {
  const { settings } = useStore()
  const logoBox = cn(
    "relative block aspect-[7553/1242] h-[1.7rem] w-full max-w-[16rem] sm:h-[1.9rem] lg:h-[2.35rem]",
    className,
  )

  if (isDefaultLogoUrl(settings.logoUrl)) {
    return (
      <span className={logoBox}>
        <IsmailBiryaniLogo
          role="img"
          aria-label={settings.name}
          className={cn("size-full", onSecondary ? "text-brand-primary" : "text-brand-secondary")}
        />
      </span>
    )
  }

  const src = settings.logoUrl!
  const vector = src.endsWith(".svg")
  return (
    <span className={cn(logoBox, !vector && "max-w-[10rem] sm:max-w-[12rem]")}>
      <Image
        src={src}
        alt={settings.name}
        fill
        priority
        sizes="(max-width: 1024px) 200px, 240px"
        unoptimized={src.startsWith("data:") || vector}
        className="object-contain object-left"
      />
    </span>
  )
}

export function SiteHeader() {
  const { count, setOpen, ready } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header className="fixed top-0 right-0 left-0 z-40 w-full max-w-[100vw]">
      <PromoStrip />
      <div
        className={cn(
          "bg-bone py-2 transition-shadow duration-300",
          scrolled && "shadow-[0_1px_0_var(--line)]",
        )}
      >
      <div
        className={cn(
          "mx-auto flex h-16 w-full max-w-[1440px] min-w-0 items-center gap-2",
          "pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]",
          "sm:gap-4 sm:pl-[max(2rem,env(safe-area-inset-left))] sm:pr-[max(2rem,env(safe-area-inset-right))]",
          "md:grid md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:gap-3 lg:gap-5 lg:pl-12 lg:pr-12 xl:gap-8",
        )}
      >
        <Link
          href="/"
          className="-my-2 min-w-0 flex-1 overflow-hidden py-2 text-ink md:flex-none md:overflow-visible md:pr-1 md:max-w-[9.5rem] lg:max-w-[11rem] xl:max-w-[14rem]"
          aria-label="Home"
        >
          <Wordmark />
        </Link>

        <nav
          aria-label="Main"
          className="hidden min-w-0 justify-center px-1 md:flex lg:px-2"
        >
          <div className="flex max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1 lg:gap-x-4 xl:gap-x-6">
            {LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="relative shrink-0 whitespace-nowrap text-[0.8125rem] font-medium text-ink/75 transition hover:text-ink lg:text-sm xl:text-[0.9375rem] pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2 pointer-coarse:after:-inset-y-3"
              >
                {l.label}
              </a>
            ))}
          </div>
        </nav>

        <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-3 xl:gap-4">
          <OpenStatus className="hidden max-w-[10.5rem] shrink-0 lg:inline-flex [&_span:last-child]:truncate" />
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="relative inline-flex h-11 max-w-full items-center gap-1.5 rounded-full bg-ink pr-3 pl-3 text-[0.9375rem] font-medium text-brand-primary transition hover:bg-ink/90 sm:gap-2 sm:pr-4 sm:pl-3.5"
            aria-label={`Your order, ${count} ${count === 1 ? "item" : "items"}`}
          >
            <ShoppingBag className="size-[1.1rem]" />
            <span className="hidden sm:inline">Order</span>
            <span
              className={cn(
                "tabular grid min-w-5 place-items-center rounded-full px-1.5 text-xs leading-5 font-semibold transition",
                ready && count > 0 ? "bg-brand-primary text-brand-secondary" : "bg-brand-primary/12 text-brand-primary/70",
              )}
            >
              {ready ? count : 0}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="grid size-11 place-items-center rounded-full text-ink ring-1 ring-ink/15 md:hidden"
            aria-label="Open navigation"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="top"
          showCloseButton={false}
          className={cn("min-h-svh border-0 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-10", MOBILE_MENU_PANEL)}
        >
          <div className="flex h-12 items-center justify-between">
            <SheetTitle className="text-brand-primary">
              <Wordmark onSecondary />
            </SheetTitle>
            <SheetClose
              render={
                <button
                  type="button"
                  className="grid size-11 place-items-center rounded-full text-brand-primary ring-1 ring-brand-primary/18"
                />
              }
            >
              <X className="size-5" />
              <span className="sr-only">Close navigation</span>
            </SheetClose>
          </div>
          <nav aria-label="Mobile" className="mt-8 flex flex-col">
            {LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-brand-primary/12 py-4 font-display text-3xl font-[400] tracking-[-0.02em] text-brand-primary"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <OpenStatus className="mt-8 text-brand-primary/88" />
        </SheetContent>
      </Sheet>
    </header>
  )
}
