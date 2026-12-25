import type { Metadata } from "next"
import { withSocial } from "@/lib/seo";
import Link from "next/link";
import { ArrowLeft, Upload, ImagePlus, Clapperboard } from "lucide-react";
import { Navigation } from "@/components/sections/navigation";
import { Footer } from "@/components/sections/footer";
import { Mp3ToMp4 } from "@/components/solutions/mp3-to-mp4";

import { SolutionJsonLd } from "@/components/site/solution-json-ld";
import { toolColour } from "@/components/site/scenes"
import { ToolVisual } from "@/components/site/tool-visual"
import { Morph } from "@/components/site/morph"
import { ToolSteps } from "@/components/solutions/tool-steps"

export const metadata: Metadata = withSocial({
  title: "MP3 to MP4 Converter, Free and Private",
  description:
    "Turn an audio file and an image into a real MP4 video with H.264 and AAC, encoded in your browser. Free, no sign-up, nothing is uploaded to a server.",
  alternates: {
    canonical: "/solutions/mp3-to-mp4",
  },
});

const steps = [
  { icon: Upload, title: "Upload Audio", description: "MP3, WAV, M4A, OGG, or FLAC, up to 2 hours" },
  { icon: ImagePlus, title: "Add a Background", description: "One image, fitted to your chosen format" },
  { icon: Clapperboard, title: "Generate & Download", description: "A real MP4, ready for YouTube or Reels" },
];

export default function Mp3ToMp4Page() {
  return (
    <main id="main" className="min-h-screen">
      <SolutionJsonLd slug="mp3-to-mp4" />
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
              Audio + image,
              <br />
              <span className="italic text-primary underline-swipe">one video.</span>
            </h1>
            <p className="max-w-2xl text-lg sm:text-xl text-muted-foreground leading-relaxed">
              Upload an audio file and a background image and get back a real MP4:
              proper H.264 video with AAC audio, encoded entirely in your browser.
              No sign-up, nothing uploaded to a server.
            </p>
          </div>
            <Morph name="tool-mp3-to-mp4"><div className="hidden overflow-hidden rounded-[2rem] p-8 lg:block" style={{ background: toolColour["mp3-to-mp4"] }}>
              <ToolVisual slug="mp3-to-mp4" />
            </div></Morph>
          </div>
        </div>
      </section>

      <section className="sheet paper !rounded-b-none pb-14 pt-10 sm:pb-20 sm:pt-16">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <Mp3ToMp4 />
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
