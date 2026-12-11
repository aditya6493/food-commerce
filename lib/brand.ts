/** Default vector wordmark (cream on navy header via `currentColor`). */
export const DEFAULT_LOGO_URL = "/images/ismail-biryani-logo.svg"

export function isDefaultLogoUrl(url: string | null | undefined): boolean {
  return !url || url === DEFAULT_LOGO_URL || url.endsWith("/ismail-biryani-logo.svg")
}