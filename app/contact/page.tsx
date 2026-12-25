import type { Metadata } from "next"
import { withSocial } from "@/lib/seo"
import { ArrowUpRight, Clock, MapPin } from "lucide-react"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { PageHero } from "@/components/site/page-hero"
import { ContactForm } from "@/components/contact/contact-form"
import { JsonLd } from "@/components/site/json-ld"
import { breadcrumbs, SITE_URL } from "@/lib/seo"
import { contactMethods } from "@/components/site/contact-methods"

export const metadata: Metadata = withSocial({
  title: "Contact Us: Start a Web Project",
  description: "Start a website, app, software, AI or automation project with kindyTech. Message us on WhatsApp, email or phone, or send the form. Based in Dar es Salaam.",
  alternates: { canonical: "/contact" },
})

const next = [
  "You get a copy of your message by email straight away.",
  "We reply within a day, by email or WhatsApp.",
  "We agree on goals, audience and what success looks like.",
]

export default function ContactPage() {
  return (
    <main id="main" className="min-h-screen">
      <JsonLd data={[breadcrumbs(["Contact", "/contact"]), { "@context": "https://schema.org", "@type": "ContactPage", url: `${SITE_URL}/contact` }]} />
      <Navigation />
      <PageHero title="Let's build" accent="something.">
        Tell us about your project, or reach us directly. We work with organisations anywhere in the world.
      </PageHero>

      <div className="sheet paper py-8 sm:py-16">
      <div className="container mx-auto grid max-w-[84rem] gap-10 px-4 sm:px-6 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
        <section id="start" aria-labelledby="form-title" className="rounded-[2rem] bg-card p-6 sm:rounded-[2.5rem] sm:p-10 lg:order-1">
          <h2 id="form-title" className="mb-8 font-serif text-3xl text-foreground sm:text-4xl">
            Start a project
          </h2>
          <ContactForm />
        </section>

        <aside className="space-y-5 lg:sticky lg:top-28 lg:order-2 lg:self-start">
          <h2 className="sr-only">Other ways to reach us</h2>
          <ul>
            {contactMethods.map((m) => (
              <li key={m.label}>
                <a
                  href={m.href}
                  target={m.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 border-b border-foreground/15 py-5"
                >
                  {m.icon}
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-2xl text-foreground">{m.label}</span>
                    <span className="block text-muted-foreground [overflow-wrap:anywhere]">{m.value}</span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground group-hover:text-moss" />
                </a>
              </li>
            ))}
          </ul>
          <div className="px-1 pt-3">
            <h2 className="font-serif text-3xl text-foreground">What happens next</h2>
            <ol className="mt-4 space-y-4">
              {next.map((step, i) => (
                <li key={step} className="flex gap-4 leading-relaxed text-muted-foreground">
                  <span aria-hidden className="font-serif text-xl italic leading-7 text-moss">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <div className="border-t border-foreground/15 px-1 pt-6">
            <p className="flex items-start gap-3 text-foreground">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-moss" />
              Dar es Salaam, Tanzania
            </p>
            <p className="mt-3 flex items-start gap-3 text-muted-foreground">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-moss" />
              East Africa Time (UTC+3). We work with clients in every time zone.
            </p>
          </div>
        </aside>
      </div>
      </div>
      <Footer />
    </main>
  )
}
