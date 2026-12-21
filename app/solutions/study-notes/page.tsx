import type { Metadata } from "next"
import { withSocial } from "@/lib/seo";
import Link from "next/link";
import { ArrowLeft, Link2, BookText, Highlighter } from "lucide-react";
import { Navigation } from "@/components/sections/navigation";
import { Footer } from "@/components/sections/footer";
import { StudyNotesTool } from "@/components/solutions/study-notes";

import { SolutionJsonLd } from "@/components/site/solution-json-ld";

export const metadata: Metadata = withSocial({
  title: "YouTube Study Notes Generator",
  description:
    "Paste a YouTube link and get the notes a top student would write: key points by topic, definitions, highlights and revision questions, linked to the video.",
  alternates: {
    canonical: "/solutions/study-notes",
  },
})

const steps = [
  { icon: Link2, title: "Paste a Link", description: "Any public lecture, tutorial or talk" },
  { icon: BookText, title: "Get Real Notes", description: "Key ideas by topic, not a transcript" },
  { icon: Highlighter, title: "Remember It", description: "Flashcards that return just before you forget" },
]

export default function StudyNotesPage() {
  return (
    <main id="main" className="min-h-screen">
      <div className="print:hidden">
        <SolutionJsonLd slug="study-notes" />
      <Navigation />
      </div>

      <section className="relative print:hidden pt-32 pb-16 sm:pt-40 sm:pb-20 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full glow-primary" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Link
            href="/solutions"
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors mb-10 min-h-11"
          >
            <ArrowLeft className="w-4 h-4" />
            All Solutions
          </Link>

          <div className="max-w-2xl">
            <h1 className="font-serif text-5xl sm:text-6xl text-foreground leading-[1.05] mb-6">
              Watch the lecture,
              <br />
              <span className="italic text-primary underline-swipe">we&rsquo;ll take notes.</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed">
              Paste a YouTube link and get the notes a top student would write: the big idea, key
              points by topic, definitions, highlights to remember and questions to test yourself,
              each linked to the exact moment in the video.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-24 sm:pb-32 print:pb-0">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <StudyNotesTool />
        </div>
      </section>

      <section className="py-16 sm:py-20 border-t print:hidden border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border border-y border-border max-w-4xl mx-auto">
            {steps.map((step, index) => (
              <div key={step.title} className="py-6 sm:py-8 sm:px-8 text-center first:pl-0 last:pr-0">
                <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <step.icon className="w-5 h-5 text-primary" />
                </div>
                <span className="text-xs font-bold tracking-widest text-muted-foreground">
                  STEP 0{index + 1}
                </span>
                <h2 className="font-serif text-lg text-foreground mt-1 mb-1.5">{step.title}</h2>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-muted-foreground mt-10 max-w-lg mx-auto">
            Notes are written by AI and can contain mistakes. Check key facts against the video
            before an exam. Keep it to personal and educational use.
          </p>
        </div>
      </section>

      <div className="print:hidden">
        <Footer />
      </div>
    </main>
  );
}
