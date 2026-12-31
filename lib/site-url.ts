function hostFromPublicUrl(raw: string | undefined): string | undefined {
  const trimmed = raw?.trim()
  if (!trimmed) return undefined
  try {
    const withProto = trimmed.includes("://") ? trimmed : `https://${trimmed}`
    return new URL(withProto).host
  } catch {
    return undefined
  }
}

/** Host for the dedicated menu subdomain (from `NEXT_PUBLIC_MENU_HOST`, no port). */
export function getMenuPublicHost(): string | undefined {
  return hostFromPublicUrl(process.env.NEXT_PUBLIC_MENU_HOST)
}

/** Full URL for the menu subdomain, or undefined when not configured. */
export function getMenuPublicUrl(pathname = "/"): string | undefined {
  const host = getMenuPublicHost()
  if (!host) return undefined
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`
  return `https://${host}${path}`
}

/** Canonical public site origin from `NEXT_PUBLIC_SITE_URL` (no trailing slash). */
export function getPublicSiteOrigin(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (!raw) return undefined
  try {
    return new URL(raw).origin
  } catch {
    return undefined
  }
}

export function getPublicSiteHost(): string | undefined {
  const origin = getPublicSiteOrigin()
  if (!origin) return undefined
  try {
    return new URL(origin).host
  } catch {
    return undefined
  }
}