import type { Metadata } from "next"
import { withSocial } from "@/lib/seo";
import Link from "next/link";
import { ArrowLeft, Upload, QrCode, Download } from "lucide-react";
import { Navigation } from "@/components/sections/navigation";
import { Footer } from "@/components/sections/footer";
import { StickerGenerator } from "@/components/solutions/sticker-generator";

import { SolutionJsonLd } from "@/components/site/solution-json-ld";
import { toolColour } from "@/components/site/scenes"
import { ToolVisual } from "@/components/site/tool-visual"
import { Morph } from "@/components/site/morph"
import { ToolSteps } from "@/components/solutions/tool-steps"

export const metadata: Metadata = withSocial({
  title: "Free QR Code Sticker Generator",
  description:
    "Turn a logo and a link into a print-ready QR sticker in seconds. Free, no sign-up, runs entirely in your browser. Download instantly as a PDF.",
  alternates: {
    canonical: "/solutions/sticker-generator",
  },
});

const steps = [
  { icon: Upload, title: "Upload", description: "Drop in your logo. Any common image format works" },
  { icon: QrCode, title: "Generate", description: "Paste your link and the QR code builds itself" },
  { icon: Download, title: "Download", description: "Get a print-ready PDF, sized and ready to go" },
];

export default function StickerGeneratorPage() {
  return (
    <main id="main" className="min-h-screen">
      <SolutionJsonLd slug="sticker-generator" />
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
              Logo. Link.
              <br />
              <span className="italic text-primary underline-swipe">Sticker.</span>
            </h1>
            <p className="max-w-2xl text-lg sm:text-xl text-muted-foreground leading-relaxed">
              Upload a logo, paste a link, and get a clean, print-ready QR sticker.
              No sign-up, no watermark, nothing saved on a server.
            </p>
          </div>
            <Morph name="tool-sticker-generator"><div className="hidden overflow-hidden rounded-[2rem] p-8 lg:block" style={{ background: toolColour["sticker-generator"] }}>
              <ToolVisual slug="sticker-generator" />
            </div></Morph>
          </div>
        </div>
      </section>

      <section className="sheet paper !rounded-b-none pb-14 pt-10 sm:pb-20 sm:pt-16">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <div className="max-w-6xl">
            <StickerGenerator />
          </div>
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
