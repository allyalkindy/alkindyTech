import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { Contact } from "@/components/site/contact"
import { JsonLd } from "@/components/site/json-ld"
import { Morph } from "@/components/site/morph"
import { PhoneFrame } from "@/components/site/phone-frame"
import { SiteShot } from "@/components/site/site-shot"
import { studies } from "@/lib/projects"
import { breadcrumbs, ORG_ID, SITE_URL, withSocial } from "@/lib/seo"

type Params = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => studies.map((p) => ({ slug: p.study.slug }))

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const found = studies.find((p) => p.study.slug === slug)
  if (!found) return {}
  return withSocial({ title: found.study.metaTitle, description: found.study.metaDescription, alternates: { canonical: `/work/${slug}` } })
}

const wrap = "container mx-auto max-w-[84rem] px-4 sm:px-6"
const jobTitle = "font-serif text-[2.6rem] leading-[1.03] tracking-[-0.015em] sm:text-6xl"
const jobText = "mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground sm:text-xl"
const onColour = (ink: "light" | "dark") => (ink === "light" ? "#fff" : "#0A0B10")

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params
  const at = studies.findIndex((p) => p.study.slug === slug)
  if (at < 0) notFound()
  const p = studies[at]
  const next = studies[(at + 1) % studies.length]
  const { study } = p
  const host = new URL(p.url).hostname.replace("www.", "")
  const visit = { href: p.url, target: "_blank", rel: "noopener noreferrer" }

  return (
    <main id="main" className="min-h-screen">
      <JsonLd
        data={[
          breadcrumbs(["Work", "/work"], [p.title, `/work/${slug}`]),
          {
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: `${p.title} website`,
            description: study.metaDescription,
            url: `${SITE_URL}/work/${slug}`,
            image: `${SITE_URL}${p.image.src}`,
            creator: { "@id": ORG_ID },
            about: { "@type": "WebSite", name: p.title, url: p.url },
          },
        ]}
      />
      <Navigation />

      <section style={{ background: p.colour, color: onColour(p.ink) }} className="mt-[5.5rem] overflow-hidden rounded-t-[2rem] pt-6 sm:mt-28 sm:rounded-t-[3.25rem] sm:pt-10">
        <div className={wrap}>
          <Link href="/work" className="inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-[6px] hover:underline">
            <ArrowLeft aria-hidden className="h-4 w-4" /> All our work
          </Link>
          <h1 className="hero-rise mt-4 font-serif text-[clamp(3.2rem,11vw,10rem)] leading-[0.94] tracking-[-0.03em]">{p.title}</h1>
          <div className="hero-rise mt-7 grid gap-7 lg:mt-10 lg:grid-cols-[1.6fr_1fr] lg:items-end lg:gap-16" style={{ animationDelay: "0.12s" }}>
            <p className="max-w-3xl font-serif text-[1.65rem] leading-snug sm:text-4xl sm:leading-[1.2]">{study.summary}</p>
            <div className="lg:justify-self-end">
              <p className="font-semibold">
                {p.category}
                {p.place && `, ${p.place}`}
              </p>
              <p className="mt-1">{p.tags.join(", ")}</p>
              <a {...visit} aria-label={`Visit ${host}`} className={`magnet mt-5 inline-flex min-h-14 items-center gap-2 rounded-full px-8 text-lg font-semibold ${p.ink === "light" ? "bg-white text-[#0A0B10]" : "bg-[#0A0B10] text-white"}`}>
                Visit the site <ArrowUpRight aria-hidden className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* The laptop's page scrolls as you scroll; the phone stands in front of it. */}
          <div className="relative mt-12 pl-0 sm:mt-20 sm:pr-[13%]">
            <Morph name={`work-${slug}`}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-2xl bg-black/20 shadow-[0_-10px_60px_-10px_rgba(0,0,0,0.45)] sm:aspect-[16/11] sm:rounded-t-[2rem]">
                <SiteShot src={p.image} alt={`The ${p.title} home page`} priority sizes="(min-width: 1344px) 1130px, 100vw" />
              </div>
            </Morph>
            <div className="absolute -bottom-16 right-3 w-[40%] sm:-bottom-24 sm:right-0 sm:w-[25%]">
              <PhoneFrame src={study.screens.home} alt={`The ${p.title} home page on a phone`} sizes="(min-width: 1024px) 320px, 40vw" />
            </div>
          </div>
        </div>
      </section>

      <section aria-label={`What people can do on the ${p.title} website`} className="sheet paper !rounded-b-none pt-16 sm:pt-28">
        <div className={wrap}>
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
            <div>
              <h2 className={jobTitle}>{study.jobs[0].title}</h2>
              <p className={jobText}>{study.jobs[0].text}</p>
            </div>
            <div data-reveal className="relative aspect-[8/5] overflow-hidden rounded-2xl border border-foreground/10 shadow-[0_30px_70px_-35px_rgba(20,22,50,0.55)] lg:-mr-10 lg:rounded-3xl xl:-mr-20">
              <Image src={study.screens.wide} alt={study.screens.wideAlt} fill sizes="(min-width: 1024px) 850px, 100vw" className="object-cover object-top" />
            </div>
          </div>

          <div className="mt-20 grid items-end gap-10 sm:mt-32 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
            <div style={{ background: p.colour }} className="flex justify-center overflow-hidden rounded-[2rem] px-8 pt-10 sm:rounded-[2.5rem] sm:pt-14">
              <div data-reveal className="-mb-[28%] w-[70%] max-w-[19rem]">
                <PhoneFrame src={study.screens.phone} alt={study.screens.phoneAlt} sizes="304px" />
              </div>
            </div>
            <div className="grid gap-10 sm:grid-cols-2 lg:gap-14 lg:pb-4">
            {study.jobs.slice(1).map((job) => (
              <div key={job.title} className="border-t-2 border-foreground pt-6 lg:pb-2">
                <h2 className="font-serif text-[2.2rem] leading-[1.05] tracking-[-0.01em] sm:text-5xl">{job.title}</h2>
                <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{job.text}</p>
              </div>
            ))}
            </div>
          </div>

          <h2 className="mt-20 font-serif text-3xl sm:mt-32 sm:text-4xl">Its colours</h2>
          <ul className="mt-6 flex h-52 overflow-hidden rounded-[1.5rem] border border-foreground/10 sm:h-72 sm:rounded-[2.5rem]">
            {study.palette.map((c) => {
              const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.hex.slice(i, i + 2), 16))
              return (
                <li key={c.hex} style={{ background: c.hex, flexGrow: c.share, color: r * 0.3 + g * 0.59 + b * 0.11 > 140 ? "#0A0B10" : "#fff" }} className="flex min-w-[6.5rem] basis-0 flex-col justify-end p-4 sm:min-w-[10rem] sm:p-7">
                  <span className="font-serif text-lg leading-tight sm:text-3xl">{c.name}</span>
                  <span className="mt-1 text-sm sm:text-base">{c.hex}</span>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="h-28 sm:h-40" />
      </section>

      <Link href={`/work/${next.study.slug}`} style={{ background: next.colour, color: onColour(next.ink) }} className="group relative -mt-10 block overflow-hidden rounded-t-[2rem] sm:rounded-t-[3.25rem]">
        <span className={`${wrap} grid gap-8 pt-12 sm:pt-20 lg:grid-cols-[1.2fr_1fr] lg:gap-16`}>
          <span className="block lg:pb-20">
            <span className="block text-lg font-semibold">Next project</span>
            <span className="mt-3 block font-serif text-[clamp(3rem,8vw,7rem)] leading-[0.96] tracking-[-0.025em]">{next.title}</span>
            <ArrowRight aria-hidden className="mt-6 h-10 w-10 transition-transform duration-300 group-hover:translate-x-3 sm:h-14 sm:w-14" />
          </span>
          <span className="relative block aspect-[16/9] overflow-hidden rounded-t-2xl lg:aspect-auto lg:min-h-[22rem] lg:rounded-t-3xl">
            <Image src={next.image.src} alt="" fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
          </span>
        </span>
      </Link>
      <Contact />
      <Footer />
    </main>
  )
}
