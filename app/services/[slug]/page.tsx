import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { Contact } from "@/components/site/contact"
import { JsonLd } from "@/components/site/json-ld"
import { PageHero } from "@/components/site/page-hero"
import { scenes } from "@/components/site/scenes"
import { SiteMaker } from "@/components/site/site-maker"
import { Showcase } from "@/components/site/service-showcase"
import { projects, studyPath } from "@/lib/projects"
import { breadcrumbs, ORG_ID, SITE_URL, withSocial } from "@/lib/seo"
import { getServicePage, servicePages, servicePath } from "@/lib/service-pages"
import { services } from "@/lib/services-data"

type Params = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => servicePages.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const found = getServicePage((await params).slug)
  if (!found) return {}
  const { metaTitle, metaDescription, slug } = found.page
  return withSocial({ title: metaTitle, description: metaDescription, alternates: { canonical: `/services/${slug}` } })
}

const h2 = "font-serif text-[2.6rem] leading-[1.03] tracking-[-0.015em] text-foreground sm:text-6xl"

export default async function ServicePage({ params }: Params) {
  const found = getServicePage((await params).slug)
  if (!found) notFound()
  const { page, service } = found
  const { bg, Scene } = scenes[service.id]
  const { showcase } = service
  const built = showcase.type === "projects" ? projects.filter((p) => showcase.titles.includes(p.title)) : []
  const path = `/services/${page.slug}`

  return (
    <main id="main" className="min-h-screen">
      <JsonLd
        data={[
          breadcrumbs(["Services", "/services"], [service.title, path]),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: page.metaTitle,
            description: page.metaDescription,
            serviceType: service.title,
            url: `${SITE_URL}${path}`,
            provider: { "@id": ORG_ID },
            areaServed: [{ "@type": "Country", name: "Tanzania" }, "Worldwide"],
          },
        ]}
      />
      <Navigation />
      <PageHero
        title={page.title}
        accent={page.accent}
        back={{ href: "/services", label: "All services" }}
        art={
          <div style={{ background: bg }} className="stage aspect-[4/3] overflow-hidden rounded-[2rem] p-2 sm:rounded-[2.5rem] sm:p-6">
            <Scene />
          </div>
        }
      >
        {page.intro}
      </PageHero>

      <div className="sheet paper pb-20 pt-16 sm:pb-28 sm:pt-24">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <section aria-labelledby="included" className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
            <div>
              <h2 id="included" className={h2}>What you get</h2>
              <Link
                href={`/contact?service=${service.contact}#start`}
                className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-7 py-3.5 font-semibold text-background transition-opacity hover:opacity-85"
              >
                Start a project <ArrowUpRight aria-hidden className="h-5 w-5" />
              </Link>
            </div>
            <ul className="divide-y divide-foreground/20 border-y border-foreground/20">
              {service.points.map((point) => (
                <li key={point} className="py-4 font-serif text-2xl leading-snug text-foreground sm:text-3xl">{point}</li>
              ))}
            </ul>
          </section>

          <div className="mt-20 grid gap-x-20 gap-y-12 sm:mt-28 md:grid-cols-2">
            {page.sections.map((s) => (
              <section key={s.title}>
                <h2 className="font-serif text-3xl leading-tight text-foreground sm:text-4xl">{s.title}</h2>
                <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">{s.text}</p>
              </section>
            ))}
          </div>

          {service.id === "websites" && (
            <section aria-label="Try it with your own business" className="maker-on-paper mt-20 sm:mt-28">
              <SiteMaker />
            </section>
          )}

          <section aria-labelledby="proof" className="mt-20 sm:mt-28">
            <h2 id="proof" className={h2}>{built.length ? "Built by us" : showcase.type === "tool" ? "Try one we made" : "What it could look like"}</h2>
            {built.length ? (
              <ul className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2">
                {built.map((p) => (
                  <li key={p.title}>
                    <Link href={studyPath(p) ?? p.url} className="group block">
                      <span className="relative block aspect-[4/3] overflow-hidden rounded-[1.5rem]" style={{ background: p.colour }}>
                        <Image src={p.image.src} alt={`The ${p.title} website`} fill sizes="(min-width: 768px) 620px, 100vw" className="object-cover object-top" />
                      </span>
                      <span className="mt-5 flex items-center justify-between gap-4 font-serif text-3xl text-foreground">
                        {p.title} <ArrowRight aria-hidden className="h-6 w-6 shrink-0 transition-transform group-hover:translate-x-1" />
                      </span>
                    </Link>
                    <p className="mt-2 max-w-xl text-lg leading-relaxed text-muted-foreground">{p.description}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground">
                <Showcase showcase={showcase} />
              </div>
            )}
          </section>

          <section aria-labelledby="questions" className="mt-20 grid gap-8 sm:mt-28 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
            <h2 id="questions" className={h2}>Questions people ask</h2>
            <div className="divide-y divide-foreground/20 border-y border-foreground/20">
              {page.faqs.map((f, i) => (
                <details key={f.q} open={i === 0} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl font-semibold leading-snug text-foreground [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <Plus aria-hidden className="h-6 w-6 shrink-0 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="max-w-2xl pb-6 text-lg leading-relaxed text-muted-foreground">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <nav aria-labelledby="others" className="mt-20 sm:mt-28">
            <h2 id="others" className="font-serif text-3xl text-foreground sm:text-4xl">Our other services</h2>
            <ul className="mt-6 grid border-t border-foreground/20 sm:grid-cols-2 sm:gap-x-20">
              {services.filter((s) => s.id !== service.id).map((s) => (
                <li key={s.id} className="border-b border-foreground/20">
                  <Link href={servicePath(s.id)} className="flex min-h-14 items-center justify-between gap-4 py-4 text-xl font-semibold text-foreground transition-colors hover:text-primary">
                    {s.title} <ArrowRight aria-hidden className="h-5 w-5 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <Contact />
      <Footer />
    </main>
  )
}
