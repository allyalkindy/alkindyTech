import type { Metadata } from "next"
import { withSocial } from "@/lib/seo"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { Contact } from "@/components/site/contact"
import { JsonLd } from "@/components/site/json-ld"
import { breadcrumbs, ORG_ID, SITE_URL } from "@/lib/seo"
import { AboutStory } from "@/components/about/story"

export const metadata: Metadata = withSocial({
  title: "About Us: Software Company in Dar es Salaam",
  description:
    "kindyTech is a software company in Dar es Salaam, Tanzania. We design and build websites, apps, custom software, AI solutions and automation for clients worldwide.",
  alternates: { canonical: "/about" },
})

export default function AboutPage() {
  return (
    <main id="main" className="min-h-screen">
      <JsonLd
        data={[
          breadcrumbs(["About", "/about"]),
          { "@context": "https://schema.org", "@type": "AboutPage", url: `${SITE_URL}/about`, about: { "@id": ORG_ID } },
        ]}
      />
      <Navigation />
      <AboutStory />
      <Contact scene={false} />
      <Footer />
    </main>
  )
}
