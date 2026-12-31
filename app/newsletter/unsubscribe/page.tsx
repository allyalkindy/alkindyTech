import type { Metadata } from "next"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { NewsletterAction } from "@/components/blog/newsletter-action"
import { ErrorPanel } from "@/components/site/error-panel"
import { readToken } from "@/lib/newsletter"

export const metadata: Metadata = { title: "Jarida", robots: { index: false, follow: false } }

export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams
  const valid = !!readToken("unsubscribe", t)
  return (
    <main id="main" lang="sw" className="min-h-screen">
      <Navigation />
      {valid ? (
        <NewsletterAction action="unsubscribe" token={t!} />
      ) : (
        <section className="mx-auto max-w-[80rem] px-4 pb-20 pt-28 sm:px-6 sm:pt-36">
          <ErrorPanel
            page
            lang="sw"
            problem={{ kind: "link", title: "Kiungo hiki hakifanyi kazi", detail: "Huenda hakijanakiliwa chote, au kimebadilika.", tips: ["Fungua barua pepe yetu yoyote, kisha bonyeza Jiondoe chini kabisa."], code: "JARIDA-KIUNGO" }}
          />
        </section>
      )}
      <Footer />
    </main>
  )
}
