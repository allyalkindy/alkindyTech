import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { PageHero } from "@/components/site/page-hero"
import { ToolScene, toolColour } from "@/components/site/scenes"

export const metadata: Metadata = {
  title: "AskDit",
  description: "AskDit is an AI assistant we are still building.",
  robots: { index: false, follow: false },
}

export default function AskDitPage() {
  return (
    <main id="main" className="min-h-screen">
      <Navigation />
      <PageHero
        title="AskDit is"
        accent="still being built."
        back={{ href: "/solutions", label: "All solutions" }}
        art={
          <div className="rounded-[2rem] p-8 sm:p-12" style={{ background: toolColour.askdit }}>
            <ToolScene slug="askdit" />
          </div>
        }
      >
        It&apos;s an AI assistant, and it isn&apos;t ready to try yet. Our other tools are finished and free to use.
      </PageHero>
      <div className="container mx-auto flex max-w-[84rem] flex-wrap items-center gap-x-7 gap-y-3 px-4 pb-20 sm:px-6 sm:pb-28">
        <Link href="/solutions" className="magnet inline-flex min-h-14 items-center gap-2 rounded-full bg-moss px-8 text-lg font-semibold text-moss-foreground">
          See the free tools <ArrowUpRight aria-hidden className="h-5 w-5" />
        </Link>
        <Link href="/contact" className="inline-flex min-h-11 items-center font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-moss">
          Ask us about AskDit
        </Link>
      </div>
      <Footer />
    </main>
  )
}
