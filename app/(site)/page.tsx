import { Combos } from "@/components/site/combos"
import { Hero } from "@/components/site/hero"
import { Showcase } from "@/components/site/showcase"
import { Story } from "@/components/site/story"
import { Visit } from "@/components/site/visit"
import { SITE_COMBOS_ENABLED, SITE_SPECIALS_ENABLED, SITE_STORY_ENABLED } from "@/lib/site-links"

export default function HomePage() {
  return (
    <>
      <Hero />
      {SITE_SPECIALS_ENABLED ? <Showcase /> : null}
      {SITE_COMBOS_ENABLED ? <Combos /> : null}
      {SITE_STORY_ENABLED ? <Story /> : null}
      <Visit />
    </>
  )
}
