import type { Metadata } from "next"
import { withSocial } from "@/lib/seo";
import Link from "next/link";
import { ArrowLeft, Link2, Radio, Lock } from "lucide-react";
import { Navigation } from "@/components/sections/navigation";
import { Footer } from "@/components/sections/footer";
import { YoutubeListener } from "@/components/solutions/youtube-listener";

import { SolutionJsonLd } from "@/components/site/solution-json-ld";
import { toolColour } from "@/components/site/scenes"
import { ToolVisual } from "@/components/site/tool-visual"
import { Morph } from "@/components/site/morph"
import { ToolSteps } from "@/components/solutions/tool-steps"

export const metadata: Metadata = withSocial({
  title: "YouTube Listener: Lock-Screen Audio Player",
  description:
    "Paste a YouTube link and listen to the audio with real lock-screen controls. Audio streams progressively and nothing is downloaded in full.",
  alternates: {
    canonical: "/solutions/youtube-listener",
  },
  // Scopes PWA installability to just this page, rather than the whole site.
  manifest: "/manifest.json",
});

const steps = [
  { icon: Link2, title: "Paste a Link", description: "Any standard YouTube video URL" },
  { icon: Radio, title: "Stream the Audio", description: "Fetched in small chunks, not one big download" },
  { icon: Lock, title: "Lock & Listen", description: "Play, pause, and seek from your lock screen" },
];

export default function YoutubeListenerPage() {
  return (
    <main id="main" className="min-h-screen">
      <SolutionJsonLd slug="youtube-listener" />
      <Navigation />

      <section className="relative pt-28 pb-10 sm:pt-36 sm:pb-14 overflow-hidden">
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
              Paste a link,
              <br />
              <span className="italic text-primary underline-swipe">keep listening.</span>
            </h1>
            <p className="max-w-2xl text-lg sm:text-xl text-muted-foreground leading-relaxed">
              Drop in a YouTube link and play the audio through real lock-screen controls,
              streamed progressively, a few seconds at a time, straight from our server.
            </p>
          </div>
            <Morph name="tool-youtube-listener"><div className="hidden overflow-hidden rounded-[2rem] p-8 lg:block" style={{ background: toolColour["youtube-listener"] }}>
              <ToolVisual slug="youtube-listener" />
            </div></Morph>
          </div>
        </div>
      </section>

      <section className="sheet paper !rounded-b-none pb-14 pt-10 sm:pb-20 sm:pt-16">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <YoutubeListener />
        </div>
      </section>

      <section className="paper bg-background pb-14 text-foreground sm:pb-20">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <ToolSteps steps={steps} />

          <p className="text-center text-xs text-muted-foreground mt-10 max-w-lg mx-auto">
            For personal and educational use only. Not intended for public or commercial
            redistribution of copyrighted content.
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
