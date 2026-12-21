import type { Metadata } from "next"
import { withSocial } from "@/lib/seo"
import Image from "next/image"
import { ArrowDown, ArrowUpRight, Check, Globe, LayoutDashboard, Workflow } from "lucide-react"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { Contact } from "@/components/site/contact"
import { PageHero } from "@/components/site/page-hero"
import { MoreLink } from "@/components/site/more-link"
import { JsonLd } from "@/components/site/json-ld"
import { breadcrumbs, ORG_ID } from "@/lib/seo"
import { projects } from "@/lib/projects"

export const metadata: Metadata = withSocial({
  title: "Web Design, Web App & Automation Services",
  description: "Website design, web application development and automation services from Dar es Salaam, Tanzania, for businesses and organisations worldwide.",
  alternates: { canonical: "/services" },
})

const services = [
  {
    id: "websites",
    icon: Globe,
    title: "Websites",
    lead: "A site that explains what you do and turns visitors into enquiries.",
    points: ["A design made for your brand", "Set up to be found by search engines", "Fast on every phone and screen", "Clear ways for visitors to reach you"],
    examples: ["Evergreen Dignity Care", "TANFWA"],
  },
  {
    id: "web-apps",
    icon: LayoutDashboard,
    title: "Web applications",
    lead: "Booking, membership, stock and ordering systems shaped around how you work.",
    points: ["Accounts and roles for your team", "Orders, bookings and payments", "An admin dashboard you can actually use", "Room to grow as you do"],
    examples: ["MIAMIA", "Zadaawa"],
  },
  {
    id: "automation",
    icon: Workflow,
    title: "Automation services",
    lead: "Hand repetitive work to software, so your team spends its time on people.",
    points: ["Connect the tools you already use", "Messages and reminders sent for you", "Reports that build themselves", "Documents and data handled automatically"],
    examples: [],
  },
]

// An illustration of an automated enquiry, not a client project.
const flow = ["A customer sends a form", "It is saved to your records", "Your team is notified", "A reply goes out"]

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
      <PageHero eyebrow="Services" title="Three things, done" accent="properly.">
        Website design, web application development and automation services from Dar es Salaam, Tanzania, for
        organisations worldwide. Pick the one you need, or combine them.
      </PageHero>

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="relative aspect-[4/3] sm:aspect-[21/9]">
          <Image
            src="/assets/art/system.jpg"
            alt="Illustration of a software system drawn as a small city of screens, servers and pipelines"
            fill
            sizes="(min-width: 1280px) 1216px, 100vw"
            className="object-cover [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_75%)]"
          />
        </div>

        <div className="space-y-8 py-12 sm:space-y-12">
          {services.map((s, i) => (
            <section key={s.id} id={s.id} data-reveal className="glass spot grid gap-10 rounded-[2.5rem] p-7 sm:p-12 lg:grid-cols-2">
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-moss text-moss-foreground shadow-[0_0_40px_-6px_hsl(var(--moss)/0.7)]">
                    <s.icon className="h-7 w-7" />
                  </span>
                  <span aria-hidden className="font-serif text-7xl italic text-white/10 sm:text-8xl">0{i + 1}</span>
                </div>
                <h2 className="mt-8 font-serif text-4xl text-foreground sm:text-5xl">{s.title}</h2>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">{s.lead}</p>
                <ul className="mt-8 space-y-3">
                  {s.points.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-foreground/90">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-moss" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              {s.examples.length > 0 ? (
                <ul className="grid content-center gap-4">
                  {projects
                    .filter((p) => s.examples.includes(p.title))
                    .map((p) => (
                      <li key={p.title}>
                        <a href={p.url} target="_blank" rel="noopener noreferrer" className="group block">
                          <span className="relative block aspect-[16/9] overflow-hidden rounded-2xl border border-white/15">
                            <Image src={p.image} alt={`${p.title} website`} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-105" />
                          </span>
                          <span className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-foreground group-hover:text-moss">
                            {p.title} <ArrowUpRight className="h-4 w-4" />
                          </span>
                        </a>
                      </li>
                    ))}
                </ul>
              ) : (
                <div className="self-center">
                  <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-moss">For example</p>
                  <ol className="flex flex-col items-center gap-2">
                    {flow.map((step, n) => (
                      <li key={step} className="flex w-full max-w-sm flex-col items-center gap-2">
                        {n > 0 && <ArrowDown aria-hidden className="h-4 w-4 animate-pulse text-moss" />}
                        <span className="w-full rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-4 text-center text-foreground">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </section>
          ))}
        </div>

        <MoreLink href="/about">See how we work</MoreLink>
      </div>
      <Contact />
      <Footer />
    </main>
  )
}
