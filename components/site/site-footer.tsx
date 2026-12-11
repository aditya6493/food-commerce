"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useStore } from "@/components/providers/store-provider"
import { IsmailBiryaniFooterLogo } from "@/components/site/ismail-biryani-footer-logo"
import { LocationAddresses } from "@/components/site/location-addresses"
import { isDefaultLogoUrl } from "@/lib/brand"

export function SiteFooter() {
  const { settings, mode } = useStore()
  const [year, setYear] = useState<number | null>(null)
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the current year must not be rendered on the server
  useEffect(() => setYear(new Date().getFullYear()), [])

  return (
    <footer className="bg-bone text-ink">
      <div className="mx-auto max-w-[1440px] px-4 pt-16 pb-10 sm:px-8 lg:px-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            {isDefaultLogoUrl(settings.logoUrl) ? (
              <IsmailBiryaniFooterLogo
                role="img"
                aria-label={settings.name}
                className="h-auto w-full max-w-[28rem]"
              />
            ) : (
              <span className="relative block h-[clamp(4.5rem,14vw,7.5rem)] w-full max-w-[28rem]">
                <Image
                  src={settings.logoUrl!}
                  alt={settings.name}
                  fill
                  sizes="(max-width: 768px) 90vw, 28rem"
                  unoptimized={settings.logoUrl!.startsWith("data:") || settings.logoUrl!.endsWith(".svg")}
                  className="object-contain object-left"
                />
              </span>
            )}
            <p className="mt-4 max-w-sm text-ink/60">{settings.description}</p>
          </div>
          <div className="text-[0.9375rem]">
            <p className="eyebrow text-ink/45">Find us</p>
            <LocationAddresses
              settings={settings}
              className="mt-3 text-ink/85"
              blockClassName="text-ink/85"
              subLabelClassName="eyebrow text-ink/45"
            />
            {settings.phone ? <p className="mt-3 text-ink/85">{settings.phone}</p> : null}
            {settings.email ? (
              <a href={`mailto:${settings.email}`} className="mt-1 block text-ink/85 hover:text-ink">
                {settings.email}
              </a>
            ) : null}
          </div>
          <nav aria-label="Footer" className="flex flex-col gap-2 text-[0.9375rem]">
            <p className="eyebrow text-ink/45">Around here</p>
            <Link href="/#menu" className="mt-1 text-ink/85 hover:text-paper">Ismail Menu</Link>
            <Link href="/#story" className="text-ink/85 hover:text-paper">Ismail Story</Link>
            <Link href="/#visit" className="text-ink/85 hover:text-paper">Visit Ismail</Link>
            {settings.instagramUrl ? (
              <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="text-ink/85 hover:text-ink">
                Instagram
              </a>
            ) : null}
          </nav>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 text-sm text-ink/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year ?? ""} {settings.name}
          </p>
          <Link href="/admin" className="hover:text-ink/80">
            {mode === "demo" ? "Restaurant dashboard (demo)" : "Staff login"}
          </Link>
        </div>
      </div>
    </footer>
  )
}
