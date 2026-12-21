import type { Metadata } from "next"
import { withSocial } from "@/lib/seo"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { Contact } from "@/components/site/contact"
import { PageHero } from "@/components/site/page-hero"
import { JsonLd } from "@/components/site/json-ld"
import { breadcrumbs, ORG_ID } from "@/lib/seo"
import { projects } from "@/lib/projects"

export const metadata: Metadata = withSocial({
  title: "Our Work: Websites & Web Apps We Built",
  description: "Live websites and web applications built by kindyTech for organisations in Tanzania and the United States. Open them and look around.",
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
      <PageHero eyebrow="Our work" title="Real products for real" accent="organisations.">
        Every one of these is live. Open them and look around.
      </PageHero>

      <ol className="container mx-auto max-w-7xl space-y-20 px-4 py-10 sm:space-y-32 sm:px-6 lg:px-8">
        {projects.map((p, i) => {
          const host = new URL(p.url).hostname.replace("www.", "")
          return (
            <li key={p.title} data-reveal className="grid items-center gap-8 lg:grid-cols-5 lg:gap-12">
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${p.title}`}
                className={`glass spot group block rounded-[2rem] p-3 lg:col-span-3 ${i % 2 ? "lg:order-2" : ""}`}
              >
                <span className="block overflow-hidden rounded-[1.4rem] border border-white/10 bg-card">
                  <span className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-moss" />
                    <span className="ml-3 truncate text-xs text-muted-foreground">{host}</span>
                  </span>
                  <span className="relative block aspect-[16/10] overflow-hidden">
                    <Image
                      src={p.image}
                      alt={`${p.title} website`}
                      fill
                      priority={i === 0}
                      sizes="(min-width: 1024px) 720px, 100vw"
                      className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </span>
                </span>
              </a>

              <div className="lg:col-span-2">
                <span aria-hidden className="font-serif text-7xl italic leading-none text-white/10">0{i + 1}</span>
                <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-moss">
                  {p.category}
                  {p.place && <span className="text-muted-foreground"> · {p.place}</span>}
                </p>
                <h2 className="mt-3 font-serif text-4xl text-foreground sm:text-5xl">{p.title}</h2>
                <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{p.description}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {p.tags.map((tag) => (
                    <li key={tag} className="rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-foreground/80">
                      {tag}
                    </li>
                  ))}
                </ul>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-2 rounded-full bg-moss py-3 pl-6 pr-5 text-sm font-semibold text-moss-foreground"
                >
                  Visit site <ArrowUpRight className="h-4 w-4" />
                </a>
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
