import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { projects, studyPath, type Project } from "@/lib/projects"
import { Heading } from "./heading"
import { MoreLink } from "./more-link"
import { SiteShot } from "./site-shot"
import { SwipeGuide } from "./swipe-guide"

// Opens the project's own page, or the live site when it has no page.
function Panel({ p, ...rest }: { p: Project; className: string; style: React.CSSProperties; children: React.ReactNode }) {
  const page = studyPath(p)
  return page ? <Link href={page} {...rest} /> : <a href={p.url} data-visit target="_blank" rel="noopener noreferrer" {...rest} />
}

export function Work() {
  return (
    <section id="work" className="section-y">
      <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
        <Heading title="Real products for real" accent="organisations.">
          Websites and systems we designed and built. Open one to see how it works.
        </Heading>

        {/* Phones swipe through the panels. On desktop each one holds still while its
            site scrolls inside, then the next slides over it. */}
        <ol data-stack className="no-scrollbar -mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-16 lg:block lg:space-y-[26svh] lg:overflow-visible lg:px-0">
          {projects.map((p, i) => (
            <li
              key={p.title}
              className="w-[86vw] max-w-[30rem] shrink-0 snap-center lg:sticky lg:w-auto lg:max-w-none"
              style={{ top: `${6 + i * 0.75}rem` }}
            >
              <Panel
                p={p}
                style={{ background: p.colour, color: p.ink === "light" ? "#fff" : "#0A0B10" }}
                className="group flex h-full flex-col overflow-hidden rounded-[2rem] shadow-[0_-18px_50px_-20px_rgba(0,0,0,0.7)] focus-visible:outline-offset-4 lg:grid lg:h-[clamp(27rem,calc(100svh-10rem),33rem)] lg:grid-cols-[1fr_1.75fr] lg:rounded-[2.5rem]"
              >
                <span className="flex flex-1 flex-col p-6 sm:p-8 lg:h-full lg:p-11">
                  <span className="text-sm font-semibold lg:text-base">
                    {p.category}
                    {p.place && `, ${p.place}`}
                  </span>
                  <span role="heading" aria-level={3} className="mt-3 block font-serif text-[2.1rem] leading-[1.02] tracking-[-0.01em] lg:text-[3.5rem]">
                    {p.title}
                  </span>
                  <span className="mt-4 block leading-relaxed lg:text-lg">{p.description}</span>
                  <span className="mt-6 inline-flex items-center gap-2 font-semibold lg:mt-auto">
                    <span className="underline decoration-2 underline-offset-[6px]">{p.study ? "See the project" : new URL(p.url).hostname.replace("www.", "")}</span>
                    {p.study ? (
                      <ArrowRight aria-hidden className="h-5 w-5 transition-transform group-hover:translate-x-1.5" />
                    ) : (
                      <ArrowUpRight aria-hidden className="h-5 w-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                    )}
                  </span>
                </span>
                {/* The screenshot runs off the edge of the panel. */}
                <span className="order-first block pl-6 pt-6 lg:order-none lg:relative lg:pl-0 lg:pt-14">
                  <span className={`relative block ${p.image.height < p.image.width ? "aspect-[36/19]" : "aspect-[10/9]"} overflow-hidden rounded-tl-2xl sm:aspect-[36/19] bg-black/20 lg:absolute lg:bottom-0 lg:left-0 lg:aspect-auto lg:h-[calc(100%-3.5rem)] lg:w-full lg:rounded-tl-3xl`}>
                    <SiteShot src={p.image} alt={`${p.title} website`} sizes="(min-width: 1024px) 860px, 86vw" />
                  </span>
                </span>
              </Panel>
            </li>
          ))}
        </ol>
        <SwipeGuide names={projects.map((p) => p.title)} />
        <MoreLink href="/work">All our work</MoreLink>
      </div>
    </section>
  )
}
