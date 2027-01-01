import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { SolutionJsonLd } from "@/components/site/solution-json-ld"
import { ToolSteps } from "@/components/solutions/tool-steps"
import { Demo } from "@/components/codeme/demo"
import { withSocial } from "@/lib/seo"

export const metadata: Metadata = withSocial({
  title: "codeMe: Free Daily Streak Tracker",
  description: "Keep a goal every day: push-ups, reading, code. Press one button when it's done and watch your year fill in with green. Free, and works on your home screen.",
  alternates: { canonical: "/solutions/codeme" },
})

const steps = [
  { title: "Name your goal", description: "100 push-ups, 10 pages, anything you can do daily" },
  { title: "Press Mark done", description: "Today turns green. Once the day is over, it’s locked" },
  { title: "Keep the run going", description: "See your days in a row and the whole year at once" },
]
const phones = [
  { name: "On iPhone", text: "Open codeMe in Safari, tap Share, then “Add to Home Screen”." },
  { name: "On Android", text: "Open codeMe in Chrome, open the menu, then tap “Install app” or “Add to Home screen”." },
]

export default function CodeMeIntro() {
  return (
    <main id="main" className="min-h-screen">
      <SolutionJsonLd slug="codeme" />
      <Navigation />
      <section className="container relative z-10 mx-auto max-w-[84rem] px-4 pb-16 pt-28 sm:px-6 sm:pb-24 sm:pt-36">
        <Link href="/solutions" className="mb-6 inline-flex min-h-11 items-center gap-2 font-semibold text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft aria-hidden className="h-4 w-4" /> All solutions
        </Link>
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div>
            <h1 className="font-serif text-[3.2rem] leading-[1] tracking-[-0.02em] sm:text-7xl lg:text-[5.6rem]">
              One goal. One square <span className="whitespace-nowrap italic text-[#39D65F]">a day.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              codeMe keeps your streak. Do your push-ups, read your pages or write your code, then mark today and watch your year turn green.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/solutions/codeme/app" className="magnet inline-flex min-h-14 items-center gap-2 rounded-full bg-[#39D65F] px-8 text-lg font-semibold text-[#0A0B10]">
                Open codeMe <ArrowRight aria-hidden className="h-5 w-5" />
              </Link>
              <p className="text-muted-foreground">Free, with an email and password.</p>
            </div>
          </div>
          <Demo />
        </div>
      </section>

      <section className="sheet paper !rounded-b-none py-14 sm:py-24">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <ToolSteps steps={steps} />
          <div className="mt-16 grid gap-8 sm:mt-24 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
            <h2 className="font-serif text-4xl leading-[1.05] sm:text-5xl">Keep it on your home screen.</h2>
            <div className="grid gap-8 sm:grid-cols-2 sm:gap-12">
              {phones.map((p) => (
                <div key={p.name}>
                  <h3 className="text-xl font-semibold">{p.name}</h3>
                  <p className="mt-2 text-lg leading-relaxed text-muted-foreground">{p.text}</p>
                </div>
              ))}
              <p className="text-lg leading-relaxed text-muted-foreground sm:col-span-2">It then opens like any other app. You can mark a day without internet, and it’s saved to your account when you’re back online.</p>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
