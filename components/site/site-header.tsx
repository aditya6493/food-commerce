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
    "relative block aspect-[7553/1242] h-[1.7rem] w-auto max-w-[min(16rem,calc(100vw-7.5rem))] shrink-0 sm:h-[1.9rem] lg:h-[2.35rem]",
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
    <span className={cn(logoBox, !vector && "w-40")}>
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
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:gap-4 sm:px-8 lg:px-12">
        <Link href="/" className="-my-2 min-w-0 shrink-0 py-2 text-ink" aria-label="Home">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden min-w-0 flex-1 items-center justify-center gap-5 md:flex lg:gap-7">
          {LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="relative whitespace-nowrap text-[0.9375rem] font-medium text-ink/75 transition hover:text-ink pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2 pointer-coarse:after:-inset-y-3"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center justify-end gap-2 sm:gap-4 md:ml-0">
          <OpenStatus className="hidden lg:inline-flex" />
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="relative inline-flex h-11 items-center gap-2 rounded-full bg-ink pr-4 pl-3.5 text-[0.9375rem] font-medium text-brand-primary transition hover:bg-ink/90"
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
