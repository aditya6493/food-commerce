import type { Metadata, Viewport } from "next"

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Dashboard" },
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  themeColor: "#EBD5C8",
}

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return children
}
