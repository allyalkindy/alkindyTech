import { BuildStory } from "./build-story"
import { FounderCard } from "./founder-card"
import { Heading } from "./heading"
import { MoreLink } from "./more-link"

export function About() {
  return (
    <section id="about" className="sheet indigo overflow-clip pt-[clamp(4rem,8vw,7rem)]">
      <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
        <Heading title="From first call to" accent="launch." />

        <BuildStory />
        <MoreLink href="/about">More about us</MoreLink>

        <FounderCard className="mt-20 lg:mt-28" />
      </div>
    </section>
  )
}
