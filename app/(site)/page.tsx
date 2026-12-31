import { Combos } from "@/components/site/combos"
import { Hero } from "@/components/site/hero"
import { Showcase } from "@/components/site/showcase"
import { Story } from "@/components/site/story"
import { Visit } from "@/components/site/visit"

export default function HomePage() {
  return (
    <>
      <Hero />
      <Showcase />
      <Combos />
      <Story />
      <Visit />
    </>
  )
}
