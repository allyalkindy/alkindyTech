import type { Metadata } from "next"
import { withSocial } from "@/lib/seo";
import Link from "next/link";
import { ArrowLeft, Upload, Gauge, Download } from "lucide-react";
import { Navigation } from "@/components/sections/navigation";
import { Footer } from "@/components/sections/footer";
import { AudioCompressor } from "@/components/solutions/audio-compressor";

import { SolutionJsonLd } from "@/components/site/solution-json-ld";
import { toolColour } from "@/components/site/scenes"
import { ToolVisual } from "@/components/site/tool-visual"
import { Morph } from "@/components/site/morph"
import { ToolSteps } from "@/components/solutions/tool-steps"

export const metadata: Metadata = withSocial({
  title: "Free Online Audio Compressor (MP3)",
  description:
    "Compress MP3 and other audio with the real LAME encoder, right in your browser. Hear the before and after, then download. Free, no sign-up, nothing uploaded.",
  alternates: {
    canonical: "/solutions/audio-compressor",
  },
});

const steps = [
  { icon: Upload, title: "Upload", description: "Drop in your audio: MP3, WAV, M4A, OGG, or FLAC" },
  { icon: Gauge, title: "Choose Quality", description: "Pick a bitrate and see the estimated size instantly" },
  { icon: Download, title: "Compare & Download", description: "Listen to both, then download the compressed MP3" },
];

export default function AudioCompressorPage() {
  return (
    <main id="main" className="min-h-screen">
      <SolutionJsonLd slug="audio-compressor" />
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
              Smaller files,
              <br />
              <span className="italic text-primary underline-swipe">same sound.</span>
            </h1>
            <p className="max-w-2xl text-lg sm:text-xl text-muted-foreground leading-relaxed">
              Upload an audio file and compress it with the real LAME MP3 encoder,
              the same engine behind Audacity and most professional audio tools.
              Pick your quality, listen to the before and after yourself, then download.
            </p>
          </div>
            <Morph name="tool-audio-compressor"><div className="hidden overflow-hidden rounded-[2rem] p-8 lg:block" style={{ background: toolColour["audio-compressor"] }}>
              <ToolVisual slug="audio-compressor" />
            </div></Morph>
          </div>
        </div>
      </section>

      <section className="sheet paper !rounded-b-none pb-14 pt-10 sm:pb-20 sm:pt-16">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <AudioCompressor />
        </div>
      </section>

      <section className="paper bg-background pb-14 text-foreground sm:pb-20">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <ToolSteps steps={steps} />
        </div>
      </section>

      <Footer />
    </main>
  );
}
