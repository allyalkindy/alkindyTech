import type { Metadata } from "next"
import { withSocial } from "@/lib/seo"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { PageHero } from "@/components/site/page-hero"
import { ToolScene, toolColour } from "@/components/site/scenes"
import { ToolSteps } from "@/components/solutions/tool-steps"
import TikTokSaverCard from "@/components/saver/TikTokSaverCard"

export const metadata: Metadata = withSocial({
  title: "TikTok Video Downloader Without Watermark",
  description: "Save a public TikTok video or its audio without the watermark. Paste the link, pick video or audio, and download. Free, no sign-up.",
  alternates: { canonical: "/tools/saver" },
})

const steps = [
  { title: "Copy the link", description: "In TikTok, tap Share on the video, then Copy link" },
  { title: "Paste it here", description: "We find the video and show you which one it is" },
  { title: "Save it", description: "Keep the video, or only its sound" },
]

export default function Page() {
  return (
    <main id="main" className="min-h-screen">
      <Navigation />
      <PageHero
        title="TikTok videos,"
        accent="no watermark."
        back={{ href: "/solutions", label: "All solutions" }}
        art={
          <div className="hidden overflow-hidden rounded-[2rem] px-8 pb-8 lg:block" style={{ background: toolColour.saver }}>
            <ToolScene slug="saver" />
          </div>
        }
      >
        Paste the link to a public TikTok video and save the clip or just its sound. Free, with no sign-up.
      </PageHero>
      <section className="sheet paper !rounded-b-none pb-14 pt-10 sm:pb-20 sm:pt-16">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <TikTokSaverCard />
          <div className="mt-14 sm:mt-20">
            <ToolSteps steps={steps} />
          </div>
          <p className="mt-8 max-w-xl text-sm leading-relaxed text-muted-foreground">Save only videos you made or have permission to use. We aren&apos;t connected to TikTok.</p>
        </div>
      </section>
      <Footer />
    </main>
  )
}
