import type { Metadata } from "next"
import { withSocial } from "@/lib/seo"
import { Fragment } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { Contact } from "@/components/site/contact"
import { PageHero } from "@/components/site/page-hero"
import { scenes } from "@/components/site/scenes"
import { MoreLink } from "@/components/site/more-link"
import { JsonLd } from "@/components/site/json-ld"
import { breadcrumbs, ORG_ID } from "@/lib/seo"
import { projects } from "@/lib/projects"
import { services, type ServiceShowcase } from "@/lib/services-data"
import { solutions } from "@/lib/solutions"

export const metadata: Metadata = withSocial({
  title: "Web, Mobile, Software, AI & Automation Services",
  description: "Website design, web and mobile app development, custom software, AI solutions and automation from Dar es Salaam, Tanzania, for clients worldwide.",
  alternates: { canonical: "/services" },
})

const link = "font-semibold text-foreground underline decoration-2 underline-offset-[6px] hover:decoration-moss"

// Proof under each service: live client sites, our own tool, or plain examples.
function Showcase({ showcase }: { showcase: ServiceShowcase }) {
  if (showcase.type === "projects") {
    const live = projects.filter((p) => showcase.titles.includes(p.title))
    return (
      <p>
        See it live:{" "}
        {live.map((p, i) => (
          <span key={p.title}>
            {i > 0 && " and "}
            <a href={p.url} target="_blank" rel="noopener noreferrer" className={link}>
              {p.title}
            </a>
          </span>
        ))}
        .
      </p>
    )
  }
  if (showcase.type === "tool") {
    const tool = solutions.find((s) => s.slug === showcase.slug)
    return tool ? (
      <p>
        We built one you can try:{" "}
        <Link href={tool.href} className={link}>
          {tool.title}
        </Link>
        .
      </p>
    ) : null
  }
  if (showcase.type === "flow") return <p>For example: {showcase.steps.map((s) => s.toLowerCase()).join(", ")}.</p>
  return <p>For example: {showcase.items.map((s) => s[0].toLowerCase() + s.slice(1)).join("; ")}.</p>
}

export default function ServicesPage() {
  return (
    <main id="main" className="min-h-screen">
      <JsonLd
        data={[
          breadcrumbs(["Services", "/services"]),
          ...services.map((s) => ({
            "@context": "https://schema.org",
            "@type": "Service",
            name: s.title,
            description: s.lead,
            serviceType: s.title,
            provider: { "@id": ORG_ID },
            areaServed: "Worldwide",
          })),
        ]}
      />
      <Navigation />
      <PageHero
        title="Everything we build, done"
        accent="properly."
        art={
          <div className="relative aspect-[4/3] lg:-mr-10 lg:aspect-square">
            <Image
              src="/assets/art/system.jpg"
              alt="Illustration of a software system drawn as a small city of screens, servers and pipelines"
              fill
              priority
              sizes="(min-width: 1024px) 900px, 100vw"
              className="object-cover [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_70%)]"
            />
          </div>
        }
      >
        Websites, web and mobile apps, custom software, AI solutions and automation, built in Dar es Salaam,
        Tanzania, for organisations worldwide. Pick the one you need, or combine them.
      </PageHero>

      <nav aria-label="Our services" className="container relative mx-auto max-w-[84rem] px-4 pb-14 sm:px-6 sm:pb-20">
        <ul className="flex flex-wrap gap-2.5">
          {services.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="inline-flex min-h-11 items-center rounded-full border border-foreground/30 px-5 font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* One chapter per service. On tall desktop screens each holds still while the next slides over it. */}
      <div>
        {services.map((s) => {
          const { bg, Scene } = scenes[s.id]
          return (
            <Fragment key={s.id}>
              {/* The link target sits outside the chapter, because a pinned one has no fixed place to jump to. */}
              <span id={s.id} aria-hidden className="chapter-mark" />
              <section
                aria-labelledby={`${s.id}-title`}
                style={{ background: bg }}
                className={`chapter stage sheet !rounded-b-none ${s.id === "ai" ? "" : "paper"}`}
              >
                <div className="container mx-auto grid max-w-[84rem] items-center gap-6 px-4 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:gap-12">
                  <div className="lg:order-2 lg:-mr-10">
                    <div className="mx-auto aspect-[4/3] max-w-[36rem] lg:max-w-none">
                      <Scene />
                    </div>
                  </div>
                  <div>
                    <h2 id={`${s.id}-title`} className="font-serif text-[3.2rem] leading-[0.98] tracking-[-0.025em] text-foreground sm:text-7xl lg:text-[min(6.4vw,5.6rem)]">{s.title}</h2>
                    <p className="mt-5 max-w-lg text-xl leading-relaxed text-foreground">{s.lead}</p>
                    <ul className="mt-6 max-w-lg divide-y divide-foreground/25 border-y border-foreground/25">
                      {s.points.map((point) => (
                        <li key={point} className="py-2.5 text-lg text-foreground">{point}</li>
                      ))}
                    </ul>
                    <div className="mt-5 max-w-lg leading-relaxed text-foreground/90">
                      <Showcase showcase={s.showcase} />
                    </div>
                    <Link
                      href={`/contact?service=${s.contact}#start`}
                      aria-label={`Start a project: ${s.title}`}
                      className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-7 py-3.5 font-semibold text-background transition-opacity hover:opacity-85"
                    >
                      Start a project <ArrowUpRight aria-hidden className="h-5 w-5" />
                    </Link>
                  </div>
                </div>
              </section>
            </Fragment>
          )
        })}
      </div>
      <div className="container relative mx-auto max-w-[84rem] px-4 pb-2 pt-4 sm:px-6">
        <MoreLink href="/about">See how we work</MoreLink>
      </div>
      <Contact />
      <Footer />
    </main>
  )
}
