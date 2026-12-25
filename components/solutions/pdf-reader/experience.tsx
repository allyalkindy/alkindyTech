"use client"

// Wraps the hero copy, the reader itself, and the step cards in one client
// component so all three can share "is the user actually reading right
// now" — once they open the book, the hero text and step cards collapse
// out of the way so the book gets the room instead of competing with
// marketing copy for space.

import Link from "next/link"
import { useState } from "react"
import { motion, AnimatePresence, MotionConfig } from "framer-motion"
import { ArrowLeft, UploadCloud, BookOpen, RefreshCw } from "lucide-react"
import { PdfReader } from "./index"
import { ToolScene, toolColour } from "@/components/site/scenes"
import { Morph } from "@/components/site/morph"
import { ToolSteps } from "@/components/solutions/tool-steps"

const steps = [
  { icon: UploadCloud, title: "Upload a PDF", description: "Stays on your device, never uploaded" },
  { icon: BookOpen, title: "Open & Read", description: "Real page-turns, two-up on a wide screen" },
  { icon: RefreshCw, title: "Pick Up Later", description: "Refresh and your page is still there" },
]

const collapse = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto" as const, opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: 0.4, ease: "easeInOut" as const },
}

export function PdfReaderExperience() {
  const [isReading, setIsReading] = useState(false)

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative pt-32 sm:pt-40 overflow-hidden">
        {!isReading && (
          <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full glow-primary" />
        )}

        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6 relative z-10">
          <Link
            href="/solutions"
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors mb-6 min-h-11"
          >
            <ArrowLeft className="w-4 h-4" />
            All Solutions
          </Link>

          <AnimatePresence initial={false}>
            {!isReading && (
              <motion.div key="hero-text" {...collapse} className="overflow-hidden">
                <div className="grid items-center gap-12 pb-16 sm:pb-20 lg:grid-cols-[1.5fr_1fr]">
                <div className="max-w-2xl">
                  <h1 className="font-serif text-[3.2rem] sm:text-7xl lg:text-[6rem] text-foreground leading-[1] tracking-[-0.02em] mb-6">
                    Read it like
                    <br />
                    <span className="italic text-primary underline-swipe">an actual book.</span>
                  </h1>
                  <p className="max-w-2xl text-lg sm:text-xl text-muted-foreground leading-relaxed">
                    Upload a PDF and turn its pages for real. Open the cover, flip through a
                    two-page spread on a wide screen, one page at a time on your phone.
                  </p>
                </div>
                  <Morph name="tool-pdf-reader"><div className="hidden overflow-hidden rounded-[2rem] p-8 lg:block" style={{ background: toolColour["pdf-reader"] }}>
                    <ToolScene slug="pdf-reader" />
                  </div></Morph>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="sheet paper !rounded-b-none pb-14 pt-10 sm:pb-20 sm:pt-16">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <PdfReader onReadingChange={setIsReading} />
        </div>
      </section>

      <AnimatePresence initial={false}>
        {!isReading && (
          <motion.section key="steps" {...collapse} className="paper overflow-hidden bg-background text-foreground">
            <div className="pb-16 sm:pb-20">
              <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
                <ToolSteps steps={steps} />
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}
