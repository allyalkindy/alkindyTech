import type { Metadata } from "next"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import TikTokSaverCard from "@/components/saver/TikTokSaverCard"

export const metadata: Metadata = {
  title: "TikTok Downloader",
  description: "Save a public TikTok video or its audio without the watermark.",
  alternates: { canonical: "/tools/saver" },
}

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
