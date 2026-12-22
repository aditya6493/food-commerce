"use client"

import { useEffect, useState } from "react"
import { useStore } from "@/components/providers/store-provider"
import { cn } from "@/lib/utils"

const PROMO_STRIP_H = "2.75rem"
const SCROLL_HIDE_AFTER = 24

/** Top-of-site offer bar; hidden when promo text is empty. */
export function PromoStrip() {
  const { settings } = useStore()
  const text = settings.promoText.trim()
  const link = settings.promoLink.trim()
  const visible = text.length > 0
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (!visible) return
    const onScroll = () => setScrolled(window.scrollY > SCROLL_HIDE_AFTER)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [visible])

  useEffect(() => {
    const applyChrome = (open: boolean) => {
      document.documentElement.style.setProperty("--site-promo-h", open ? PROMO_STRIP_H : "0px")
      document.documentElement.classList.toggle("has-promo-strip", open)
    }
    if (!visible) {
      applyChrome(false)
      return () => applyChrome(false)
    }
    if (scrolled) {
      const t = window.setTimeout(() => applyChrome(false), 260)
      return () => window.clearTimeout(t)
    }
    applyChrome(true)
    return () => applyChrome(false)
  }, [visible, scrolled])

  if (!visible) return null

  const collapsed = scrolled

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
    <div
      className={cn(
        "overflow-hidden bg-brand-secondary transition-[max-height,opacity] duration-300 ease-out motion-reduce:transition-none",
        collapsed ? "max-h-0 opacity-0" : "max-h-[2.75rem] opacity-100",
      )}
      aria-hidden={collapsed}
    >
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