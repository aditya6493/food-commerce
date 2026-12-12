"use client"

import { useEffect } from "react"
import { useStore } from "@/components/providers/store-provider"
import { cn } from "@/lib/utils"

const PROMO_STRIP_H = "2.75rem"

/** Top-of-site offer bar; hidden when promo text is empty. */
export function PromoStrip() {
  const { settings } = useStore()
  const text = settings.promoText.trim()
  const link = settings.promoLink.trim()
  const visible = text.length > 0

  useEffect(() => {
    document.documentElement.style.setProperty("--site-promo-h", visible ? PROMO_STRIP_H : "0px")
    document.documentElement.classList.toggle("has-promo-strip", visible)
    return () => {
      document.documentElement.style.setProperty("--site-promo-h", "0px")
      document.documentElement.classList.remove("has-promo-strip")
    }
  }, [visible])

  if (!visible) return null

  const rowClass =
    "whitespace-nowrap text-[0.8125rem] font-medium leading-none text-brand-primary sm:text-sm"

  const mobileMarquee = (
    <div className="flex h-[2.75rem] items-center overflow-hidden sm:hidden">
      <div
        className={cn(
          "flex w-max items-center motion-safe:animate-[promo-marquee_32s_linear_infinite]",
          "motion-reduce:animate-none motion-reduce:max-w-full motion-reduce:overflow-x-auto motion-reduce:[scrollbar-width:none]",
        )}
      >
        <span className={cn(rowClass, "px-4")}>{text}</span>
        <span aria-hidden className={cn(rowClass, "pl-8")}>
          {text}
        </span>
      </div>
    </div>
  )

  const desktop = (
    <span className="line-clamp-1 px-4 text-center text-[0.8125rem] font-medium text-brand-primary sm:text-sm">
      {text}
    </span>
  )

  return (
    <div className="bg-brand-secondary">
      <div className="mx-auto max-w-[1440px] sm:px-8 lg:px-12">
        {link ? (
          <a href={link} className="block hover:underline underline-offset-2">
            {mobileMarquee}
            <div className="hidden h-[2.75rem] items-center justify-center sm:flex">{desktop}</div>
          </a>
        ) : (
          <>
            {mobileMarquee}
            <p className="hidden h-[2.75rem] items-center justify-center sm:flex">{desktop}</p>
          </>
        )}
      </div>
    </div>
  )
}