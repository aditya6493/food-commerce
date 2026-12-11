"use client"

import { useStore } from "@/components/providers/store-provider"

/** Applies the owner's brand colour everywhere, including portalled dialogs. */
export function BrandStyle() {
  const { settings } = useStore()
  const primary = /^#[0-9a-f]{6}$/i.test(settings.brandAccent) ? settings.brandAccent : "#13294B"
  return (
    <style>{`:root{
      --brand-primary:${primary};
      --bone:${primary};
      --background:${primary};
      --moss-ink:${primary};
      --primary-foreground:${primary};
      --secondary-foreground:${primary};
      --accent-foreground:${primary};
    }}`}</style>
  )
}
