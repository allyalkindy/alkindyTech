import type { Metadata } from "next"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { Contact } from "@/components/site/contact"
import { AboutStory } from "@/components/about/story"

export const metadata: Metadata = {
  title: "About",
  description:
    "kindyTech is a software company in Dar es Salaam building websites, web applications and automation services for organisations anywhere.",
  alternates: { canonical: "/about" },
}

export default function AboutPage() {
  return (
    <main id="main" className="min-h-screen">
      <Navigation />
      <AboutStory />
      <Contact />
      <Footer />
    </main>
  )
}
