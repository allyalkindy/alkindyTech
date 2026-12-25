import type { Metadata } from "next"
import { withSocial } from "@/lib/seo";
import Link from "next/link";
import { ArrowLeft, Link2, BookText, Highlighter } from "lucide-react";
import { Navigation } from "@/components/sections/navigation";
import { Footer } from "@/components/sections/footer";
import { StudyNotesTool } from "@/components/solutions/study-notes";

import { SolutionJsonLd } from "@/components/site/solution-json-ld";
import { toolColour } from "@/components/site/scenes"
import { ToolVisual } from "@/components/site/tool-visual"
import { Morph } from "@/components/site/morph"
import { ToolSteps } from "@/components/solutions/tool-steps"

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

      <section className="relative print:hidden pt-28 pb-10 sm:pt-36 sm:pb-14 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full glow-primary" />

        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6 relative z-10">
          <Link
            href="/solutions"
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors mb-6 min-h-11"
          >
            <ArrowLeft className="w-4 h-4" />
            All Solutions
          </Link>

          <div className="grid items-center gap-12 lg:grid-cols-[1.5fr_1fr]">
<div className="max-w-4xl">
            <h1 className="font-serif text-[3.2rem] sm:text-7xl lg:text-[6rem] text-foreground leading-[1] tracking-[-0.02em] mb-6">
              Watch the lecture,
              <br />
              <span className="italic text-primary underline-swipe">we&rsquo;ll take notes.</span>
            </h1>
            <p className="max-w-2xl text-lg sm:text-xl text-muted-foreground leading-relaxed">
              Paste a YouTube link and get the notes a top student would write: the big idea, key
              points by topic, definitions, highlights to remember and questions to test yourself,
              each linked to the exact moment in the video.
            </p>
          </div>
            <Morph name="tool-study-notes"><div className="hidden overflow-hidden rounded-[2rem] p-8 lg:block" style={{ background: toolColour["study-notes"] }}>
              <ToolVisual slug="study-notes" />
            </div></Morph>
          </div>
        </div>
      </section>

      <section className="sheet paper !rounded-b-none pb-14 pt-10 sm:pb-20 sm:pt-16 print:pb-0">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <StudyNotesTool />
        </div>
      </section>

      <section className="paper bg-background pb-14 text-foreground print:hidden sm:pb-20">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <ToolSteps steps={steps} />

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
