import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { solutions } from "@/lib/solutions"
import { Heading } from "./heading"
import { Morph } from "./morph"
import { SiteMaker } from "./site-maker"
import { MoreLink } from "./more-link"
import { lightTools, toolColour } from "./scenes"
import { LiveSticker } from "./live-sticker"
import { siteQr, ToolVisual } from "./tool-visual"

const spans = ["col-span-2 lg:col-span-7", "col-span-2 lg:col-span-5", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-6", "col-span-2 lg:col-span-6"]

export function Products() {
  return (
    <section id="solutions" className="section-y">
      <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
        <Heading title="Try our work" accent="yourself.">
          Start with your own website, then use the free tools we built.
        </Heading>
        <div className="mt-10 lg:mt-16">
          <SiteMaker />
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:gap-5 sm:mt-5 lg:grid-cols-12">
          {solutions
            .filter((s) => s.status === "live")
            .map((s, i) => (
              <li key={s.slug} data-reveal className={spans[i % spans.length]}>
                <Morph name={`tool-${s.slug}`}>
                {s.slug === "sticker-generator" ? (
                  <LiveSticker title={s.title} qr={siteQr.path} qrSize={siteQr.size} />
                ) : (
                  <Link
                    href={s.href}
                    style={{ background: toolColour[s.slug], color: lightTools.has(s.slug) ? "#0A0B10" : "#fff" }}
                    className="group flex h-full flex-col overflow-hidden rounded-3xl p-3 sm:p-5 lg:h-[21rem] lg:rounded-[2rem] lg:p-7"
                  >
                    <span className="block aspect-[16/9] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-[1.04] lg:aspect-auto lg:min-h-0 lg:flex-1">
                      <ToolVisual slug={s.slug} />
                    </span>
                    <span className="mt-3 flex items-end justify-between gap-3 px-1 pb-1 sm:mt-5">
                      <span>
                        <span className="block font-serif text-lg leading-tight sm:text-2xl lg:text-[1.75rem]">{s.title}</span>
                        <span className="mt-1 block text-[13px] leading-snug sm:text-base">{s.tagline}</span>
                      </span>
                      <ArrowUpRight aria-hidden className="hidden h-6 w-6 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 sm:block" />
                    </span>
                  </Link>
                )}
                </Morph>
              </li>
            ))}
        </ul>
        <MoreLink href="/solutions">All our tools</MoreLink>
      </div>
    </section>
  )
}
