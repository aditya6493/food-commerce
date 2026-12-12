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