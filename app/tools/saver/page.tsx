import type { Metadata } from "next"
import { withSocial } from "@/lib/seo"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import TikTokSaverCard from "@/components/saver/TikTokSaverCard"

export const metadata: Metadata = withSocial({
  title: "TikTok Video Downloader Without Watermark",
  description: "Save a public TikTok video or its audio without the watermark. Paste the link, pick video or audio, and download. Free, no sign-up.",
  alternates: { canonical: "/tools/saver" },
})

export default function Page() {
  return (
    <main id="main" className="min-h-screen">
      <Navigation />
      <section className="flex min-h-[80svh] flex-col items-center justify-center pb-16 pt-32">
        <TikTokSaverCard />
      </section>
      <Footer />
    </main>
  )
}
