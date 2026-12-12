"use client"

import Link from "next/link"
import { IsmailBiryaniFooterLogo } from "@/components/site/ismail-biryani-footer-logo"

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-svh place-items-center bg-bone px-6 py-12 text-center text-ink">
      <div className="max-w-md">
        <Link href="/" className="mx-auto inline-block" aria-label="Ismail Biryani — home">
          <IsmailBiryaniFooterLogo className="mx-auto h-[2.75rem] w-[calc(2.75rem*514/183)] max-w-[min(100%,14rem)] text-brand-secondary sm:h-[3.125rem] sm:w-[calc(3.125rem*514/183)]" />
        </Link>
        <p className="eyebrow mt-10 text-ink-soft">Something went wrong</p>
        <h1 className="mt-3 font-display text-[clamp(2rem,8vw,2.75rem)] leading-[1.02] tracking-[-0.02em] text-balance">
          We couldn&apos;t load this page.
        </h1>
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-soft">
          It&apos;s on our side, not yours. Try again, or head back to the menu and keep browsing.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-ink px-6 text-[0.9375rem] font-medium text-paper sm:w-auto"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-12 w-full items-center justify-center rounded-full px-6 text-[0.9375rem] font-medium text-ink ring-1 ring-ink/20 transition hover:bg-ink/5 sm:w-auto"
          >
            Back to the menu
          </Link>
        </div>
      </div>
    </main>
  )
}