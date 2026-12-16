"use client"

import Link from "next/link"
import { useEffect, useState, type ReactNode } from "react"
import { ArrowUpRight, Navigation } from "lucide-react"
import { useStore } from "@/components/providers/store-provider"
import { Wordmark } from "@/components/site/site-header"
import { IsmailBiryaniLogo } from "@/components/site/ismail-biryani-logo"
import { OpenStatus } from "@/components/site/open-status"
import { directionsHref, SITE_PATHS, telHref } from "@/lib/site-links"
import { getPublicSiteHost, getPublicSiteOrigin } from "@/lib/site-url"
import { cn } from "@/lib/utils"

const EXPLORE = [
  { href: SITE_PATHS.plates, label: "Ismail Specials" },
  { href: SITE_PATHS.combos, label: "Ismail Combos" },
  { href: SITE_PATHS.menu, label: "Full menu" },
  { href: SITE_PATHS.story, label: "Our story" },
  { href: SITE_PATHS.visit, label: "Visit & hours" },
  { href: SITE_PATHS.reserve, label: "Reserve a table" },
] as const

function FooterLink({
  href,
  children,
  external,
  index,
}: {
  href: string
  children: ReactNode
  external?: boolean
  index: number
}) {
  const className =
    "group flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-[0.9375rem] font-semibold text-ink/88 transition hover:bg-ink/[0.08] hover:text-ink"
  const inner = (
    <>
      <span className="flex items-center gap-3">
        <span className="tabular text-[0.625rem] font-bold tracking-widest text-ink/45">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span>{children}</span>
      </span>
      <ArrowUpRight className="size-4 shrink-0 opacity-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-70" />
    </>
  )
  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {inner}
      </a>
    )
  }
  return (
    <Link href={href} className={className}>
      {inner}
    </Link>
  )
}

function FooterPanel({
  className,
  children,
  label,
  number,
}: {
  className?: string
  children: ReactNode
  label: string
  number: string
}) {
  return (
    <div
      className={cn(
        "rounded-[1.35rem] bg-brand-secondary p-6 font-medium text-brand-primary shadow-[0_14px_44px_-30px_rgb(19_41_75_/_0.45)] ring-[1.5px] ring-inset ring-brand-primary/22 sm:p-7",
        "[--ink:var(--brand-primary)] [--ink-soft:color-mix(in_oklab,var(--brand-primary)_42%,#6b7280)] [--line:rgb(19_41_75_/_0.14)] [--bone:var(--brand-secondary)] [--brand:#b5453a]",
        className,
      )}
    >
      <div className="flex items-baseline justify-between gap-4">
        <p className="eyebrow font-bold text-ink/58">{label}</p>
        <span className="font-mono text-[0.625rem] font-semibold tabular-nums tracking-widest text-ink/42">{number}</span>
      </div>
      <div className="mt-5">{children}</div>
    </div>
  )
}

export function SiteFooter() {
  const { settings, mode } = useStore()
  const [year, setYear] = useState<number | null>(null)
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the current year must not be rendered on the server
  useEffect(() => setYear(new Date().getFullYear()), [])

  const callUrl = telHref(settings.phone)
  const directionsUrl = directionsHref(settings.mapUrl)
  const siteOrigin = getPublicSiteOrigin()
  const siteHost = getPublicSiteHost()
  const cityShort = settings.city.split(",")[0]?.trim() || settings.city

  return (
    <footer className="grain relative overflow-hidden border-t border-line bg-bone text-ink">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_12%_-8%,rgb(235_213_200/0.14),transparent_55%)]"
      />

      <div className="relative mx-auto max-w-[1440px] px-4 pt-16 pb-12 sm:px-8 lg:px-12 lg:pt-20 lg:pb-14">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between lg:gap-14">
          <div className="max-w-2xl">
            <Link href="/" className="inline-block max-w-full rounded-sm focus-visible:outline-offset-4">
              <Wordmark className="h-[clamp(2.15rem,5.4vw,2.85rem)] w-[min(100%,calc(clamp(2.15rem,5.4vw,2.85rem)*7553/1242))] max-w-full" />
            </Link>
            <p className="mt-6 max-w-xl text-pretty text-[0.9375rem] leading-relaxed text-ink/52">
              {settings.description}
            </p>
          </div>

          <a
            href="#menu"
            className="group inline-flex h-14 shrink-0 items-center justify-center gap-2.5 self-start rounded-full bg-ink px-9 text-sm font-semibold text-bone shadow-[0_18px_40px_-22px_rgb(235_213_200/0.55)] transition hover:bg-ink/92 lg:self-auto"
          >
            {settings.orderingEnabled ? "Order online" : "View menu"}
            <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-12 lg:gap-5">
          <FooterPanel label="Reach us" number="01" className="sm:col-span-2 lg:col-span-5">
            <div className="space-y-6">
              {settings.phone ? (
                <div>
                  <p className="text-[0.625rem] font-bold tracking-[0.2em] text-ink/52 uppercase">Call</p>
                  <a
                    href={callUrl}
                    className="mt-1.5 block font-display text-[clamp(1.65rem,3.2vw,2.35rem)] leading-none font-semibold tracking-[-0.02em] text-ink tabular-nums transition hover:text-ink/85"
                  >
                    {settings.phone}
                  </a>
                </div>
              ) : null}

              <ul className="grid gap-3 border-t border-ink/16 pt-5 text-[0.9375rem] sm:grid-cols-2">
                {settings.email ? (
                  <li>
                    <p className="text-[0.625rem] font-bold tracking-[0.2em] text-ink/52 uppercase">Email</p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-1 inline-block font-semibold text-ink/90 transition hover:text-ink"
                    >
                      {settings.email}
                    </a>
                  </li>
                ) : null}
                {siteOrigin && siteHost ? (
                  <li>
                    <p className="text-[0.625rem] font-bold tracking-[0.2em] text-ink/52 uppercase">Web</p>
                    <a
                      href={siteOrigin}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-semibold text-ink/90 transition hover:text-ink"
                    >
                      {siteHost}
                      <ArrowUpRight className="size-3.5 opacity-50" />
                    </a>
                  </li>
                ) : null}
              </ul>

              {settings.mapUrl ? (
                <div className="flex flex-wrap gap-2">
                  <a
                    href={settings.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink/22 bg-ink/[0.07] px-4 py-2 text-xs font-semibold text-ink/92 transition hover:border-ink/32 hover:bg-ink/[0.11]"
                  >
                    {settings.addressLine2 ? "Bhavanipuram" : cityShort}
                    <ArrowUpRight className="size-3 opacity-50" />
                  </a>
                  {settings.addressLine2 && settings.mapUrl2 ? (
                    <a
                      href={settings.mapUrl2}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-ink/22 bg-ink/[0.07] px-4 py-2 text-xs font-semibold text-ink/92 transition hover:border-ink/32 hover:bg-ink/[0.11]"
                    >
                      Autonagar
                      <ArrowUpRight className="size-3 opacity-50" />
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </FooterPanel>

          <FooterPanel label="Explore" number="02" className="lg:col-span-4">
            <nav aria-label="Footer" className="-mx-1 flex flex-col">
              {EXPLORE.map((item, i) => (
                <FooterLink key={item.href} href={item.href} index={i}>
                  {item.label}
                </FooterLink>
              ))}
              {settings.instagramUrl ? (
                <FooterLink href={settings.instagramUrl} external index={EXPLORE.length}>
                  Instagram
                </FooterLink>
              ) : null}
            </nav>
          </FooterPanel>

          <FooterPanel label="Right now" number="03" className="sm:col-span-2 lg:col-span-3">
            <OpenStatus className="font-semibold text-ink/92" />
            <p className="mt-4 text-sm font-medium leading-relaxed text-ink/62">
              {settings.deliveryEnabled && settings.pickupEnabled
                ? "Pickup and delivery when we're open."
                : settings.deliveryEnabled
                  ? "Delivery when we're open."
                  : settings.pickupEnabled
                    ? "Pickup when we're open."
                    : "See the menu and visit us in person."}
            </p>
          </FooterPanel>
        </div>
      </div>

      <div className="border-t border-line/80 px-4 pt-10 pb-2 sm:px-6 lg:px-8">
        <IsmailBiryaniLogo
          role="img"
          aria-label={settings.name}
          className="h-auto w-full text-ink/20"
        />
      </div>

      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-6 sm:px-8 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-x-4 lg:gap-y-2 lg:px-12">
        <p className="min-w-0 text-center text-[0.6875rem] tracking-wide text-ink/38 uppercase lg:text-left">
          <span className="normal-case tracking-normal">
            © {year ?? ""} {settings.name}
            {cityShort ? ` · ${cityShort}` : ""}
          </span>
        </p>
        <nav
          aria-label="Mobile footer links"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[0.75rem] font-semibold text-ink/72 lg:hidden"
        >
          <Link href={SITE_PATHS.home} className="transition hover:text-ink">
            Home
          </Link>
          <Link href={SITE_PATHS.menu} className="transition hover:text-ink">
            Menu
          </Link>
          <Link href={SITE_PATHS.reserve} className="transition hover:text-ink">
            Book
          </Link>
          {settings.mapUrl ? (
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition hover:text-ink"
            >
              <Navigation className="size-3.5" strokeWidth={2.25} aria-hidden />
              Directions
            </a>
          ) : (
            <Link href={SITE_PATHS.visit} className="inline-flex items-center gap-1 transition hover:text-ink">
              <Navigation className="size-3.5" strokeWidth={2.25} aria-hidden />
              Visit
            </Link>
          )}
          {callUrl ? (
            <a href={callUrl} className="transition hover:text-ink">
              Call
            </a>
          ) : null}
        </nav>
        <Link
          href="/admin"
          className="shrink-0 text-center text-[0.6875rem] normal-case tracking-normal text-ink/38 transition hover:text-ink/65 lg:text-left"
        >
          {mode === "demo" ? "Demo dashboard" : "Staff login"}
        </Link>
      </div>
    </footer>
  )
}