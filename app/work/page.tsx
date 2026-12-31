import type { Metadata } from "next"
import { withSocial } from "@/lib/seo"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { Contact } from "@/components/site/contact"
import { SiteShot } from "@/components/site/site-shot"
import { HeroFan } from "@/components/site/hero-fan"
import { PageHero } from "@/components/site/page-hero"
import { JsonLd } from "@/components/site/json-ld"
import { breadcrumbs, ORG_ID } from "@/lib/seo"
import { Morph } from "@/components/site/morph"
import { projects, studyPath } from "@/lib/projects"

export const metadata: Metadata = withSocial({
  title: "Our Work: Websites & Web Apps We Built",
  description: "Websites and web applications built by kindyTech for organisations in Tanzania and the United States. Open them and look around.",
  alternates: { canonical: "/work" },
})

export default function WorkPage() {
  return (
    <main id="main" className="min-h-screen">
      <JsonLd
        data={[
          breadcrumbs(["Work", "/work"]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: projects.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: { "@type": "WebSite", name: p.title, url: p.url, description: p.description, creator: { "@id": ORG_ID } },
            })),
          },
        ]}
      />
      <Navigation />
      <PageHero title="Real products for real" accent="organisations."
        art={
          <HeroFan>
            {[projects[0], projects[3], projects[1]].map((p) => (
              <Image key={p.title} src={p.image.src} alt="" fill sizes="(min-width: 1024px) 300px, 45vw" className="object-cover object-top" />
            )) as [React.ReactNode, React.ReactNode, React.ReactNode]}
          </HeroFan>
        }
      >
        Websites and systems we designed and built. Step inside each one to see how it works.
      </PageHero>

      <ol>
        {projects.map((p, i) => {
          const page = studyPath(p)
          const button = "inline-flex min-h-12 items-center gap-2 rounded-full px-7 py-3.5 font-semibold transition-opacity hover:opacity-85"
          const solid = p.ink === "light" ? "bg-white text-[#0A0B10]" : "bg-[#0A0B10] text-white"
          const shot = (
            <span className={`relative block ${p.image.height < p.image.width ? "aspect-[36/19]" : "aspect-[4/5]"} overflow-hidden rounded-t-2xl bg-black/20 shadow-[0_-10px_60px_-10px_rgba(0,0,0,0.45)] sm:aspect-[36/19] sm:rounded-t-[2rem]`}>
              <SiteShot src={p.image} alt={`${p.title} website`} priority={i === 0} sizes="(min-width: 1344px) 1296px, 100vw" />
            </span>
          )
          const host = new URL(p.url).hostname.replace("www.", "")
          return (
            <li
              key={p.title}
              style={{ background: p.colour, color: p.ink === "light" ? "#fff" : "#0A0B10" }}
              className="relative -mt-10 overflow-hidden rounded-t-[2rem] pt-12 first:mt-0 sm:rounded-t-[3.25rem] sm:pt-20"
            >
              <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
                <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16">
                  <div>
                    <p className="font-semibold sm:text-lg">
                      {p.category}
                      {p.place && `, ${p.place}`}
                    </p>
                    <h2 className="mt-3 font-serif text-[3rem] leading-[0.98] tracking-[-0.02em] sm:text-7xl lg:text-[6.5rem]">{p.title}</h2>
                  </div>
                  <div className="lg:pb-3">
                    <p className="max-w-lg text-lg leading-relaxed">{p.description}</p>
                    <p className="mt-3">{p.tags.join(", ")}</p>
                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                      {page && (
                        <Link href={page} className={`${button} ${solid}`}>
                          See the project <ArrowRight aria-hidden className="h-5 w-5" />
                        </Link>
                      )}
                      <a href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${p.title}`} className={page ? "inline-flex min-h-11 items-center gap-1.5 font-semibold underline decoration-2 underline-offset-[6px]" : `${button} ${solid}`}>
                        {host} <ArrowUpRight aria-hidden className="h-5 w-5" />
                      </a>
                    </div>
                  </div>
                </div>
                <div className="mt-10 sm:mt-16">
                  {page ? (
                    <Link href={page} tabIndex={-1} aria-hidden className="block">
                      <Morph name={`work-${p.study!.slug}`}>{shot}</Morph>
                    </Link>
                  ) : (
                    <a href={p.url} target="_blank" rel="noopener noreferrer" data-visit tabIndex={-1} aria-hidden className="block">
                      {shot}
                    </a>
                  )}
                </div>
                {i < projects.length - 1 && <div className="h-10" />}
              </div>
            </li>
          )
        })}
      </ol>
      <Contact />
      <Footer />
    </main>
  )
}
