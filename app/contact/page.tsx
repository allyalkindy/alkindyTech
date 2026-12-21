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

export default function ContactPage() {
  return (
    <main id="main" className="min-h-screen">
      <JsonLd data={[breadcrumbs(["Contact", "/contact"]), { "@context": "https://schema.org", "@type": "ContactPage", url: `${SITE_URL}/contact` }]} />
      <Navigation />
      <PageHero eyebrow="Contact" title="Let's build" accent="something.">
        Tell us about your project, or reach us directly. We work with organisations anywhere in the world.
      </PageHero>

      <div className="container mx-auto grid max-w-7xl gap-8 px-4 pb-24 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:gap-10 lg:px-8 lg:pb-32">
        <section id="start" aria-labelledby="form-title" className="glass glass-deep rounded-[2.5rem] p-6 sm:p-10 lg:order-1">
          <h2 id="form-title" className="mb-8 font-serif text-3xl text-foreground sm:text-4xl">
            Start a project
          </h2>
          <ContactForm />
        </section>

        <aside className="space-y-5 lg:order-2">
          <h2 className="sr-only">Other ways to reach us</h2>
          <ul className="space-y-3">
            {contactMethods.map((m) => (
              <li key={m.label}>
                <a
                  href={m.href}
                  target={m.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="glass spot group flex items-center gap-4 rounded-3xl p-5"
                >
                  {m.icon}
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-foreground">{m.label}</span>
                    <span className="block text-sm text-muted-foreground [overflow-wrap:anywhere]">{m.value}</span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground group-hover:text-moss" />
                </a>
              </li>
            ))}
          </ul>
          <div className="glass rounded-3xl p-6">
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
      <Footer />
    </main>
  )
}
