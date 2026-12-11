"use client"

import { ArrowUpRight } from "lucide-react"
import { useEffect } from "react"
import { useStore } from "@/components/providers/store-provider"

/** Top-of-site offer bar; hidden when promo text is empty. */
export function PromoStrip() {
  const { settings } = useStore()
  const text = settings.promoText.trim()
  const link = settings.promoLink.trim()
  const visible = text.length > 0

  useEffect(() => {
    document.documentElement.style.setProperty("--site-promo-h", visible ? "2.75rem" : "0px")
    document.documentElement.classList.toggle("has-promo-strip", visible)
    return () => {
      document.documentElement.style.setProperty("--site-promo-h", "0px")
      document.documentElement.classList.remove("has-promo-strip")
    }
  }, [visible])

  if (!visible) return null

  const inner = (
    <>
      <span className="line-clamp-2 text-pretty sm:line-clamp-1">{text}</span>
      {link ? <ArrowUpRight className="size-3.5 shrink-0 opacity-80" aria-hidden /> : null}
    </>
  )

  return (
    <div className="flex h-[2.75rem] items-center bg-brand-secondary text-brand-primary">
      <div className="mx-auto flex max-w-[1440px] items-center justify-center px-4 text-center text-[0.8125rem] font-semibold tracking-[0.01em] sm:px-8 sm:text-sm lg:px-12">
        {link ? (
          <a href={link} className="inline-flex max-w-full items-center justify-center gap-1.5 hover:underline underline-offset-2">
            {inner}
          </a>
        ) : (
          <p className="inline-flex max-w-full items-center justify-center gap-1.5">{inner}</p>
        )}
      </div>
    </div>
  )
}