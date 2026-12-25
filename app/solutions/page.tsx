import type { Metadata } from "next"
import { withSocial } from "@/lib/seo";
import { Navigation } from "@/components/sections/navigation";
import { Footer } from "@/components/sections/footer";
import { PageHero } from "@/components/site/page-hero";
import { JsonLd } from "@/components/site/json-ld"
import { breadcrumbs } from "@/lib/seo"
import { HeroFan } from "@/components/site/hero-fan"
import { toolColour } from "@/components/site/scenes"
import { ToolVisual } from "@/components/site/tool-visual";
import { solutions } from "@/lib/solutions";
import { SolutionsGrid } from "@/components/solutions/solutions-grid";

export const metadata: Metadata = withSocial({
  title: "Free Online Tools: QR Stickers, Audio & More",
  description:
    "Free online tools from kindyTech: a QR code sticker generator, audio compressor, MP3 to MP4 converter, PDF reader and YouTube study notes. No sign-up.",
  alternates: {
    canonical: "/solutions",
  },
});

export default function SolutionsPage() {
  return (
    <main id="main" className="min-h-screen">
      <JsonLd data={breadcrumbs(["Solutions", "/solutions"])} />
      <Navigation />

      <PageHero title="Small tools, built" accent="well."
        art={
          <HeroFan>
            {["audio-compressor", "youtube-listener", "sticker-generator"].map((slug) => (
              <span key={slug} className="flex h-full items-center p-4" style={{ background: toolColour[slug] }}>
                <ToolVisual slug={slug} />
              </span>
            )) as [React.ReactNode, React.ReactNode, React.ReactNode]}
          </HeroFan>
        }
      >
        Free tools we build for one job each, done properly. No accounts, no clutter.
      </PageHero>


      <section className="sheet paper pb-16 pt-10 sm:pb-28 sm:pt-16">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <SolutionsGrid visuals={Object.fromEntries(solutions.map((s) => [s.slug, <ToolVisual key={s.slug} slug={s.slug} />]))} />
        </div>
      </section>

      <Footer />
    </main>
  );
}
