import type { Metadata } from "next"
import { MenuSection } from "@/components/site/menu-section"

export const metadata: Metadata = {
  title: "Menu",
  description: "Browse the full Ismail Biryani menu — soups, starters, biryanis, curries, and more. Order pickup or delivery in Vijayawada.",
}

export default function MenuPage() {
  return <MenuSection />
}