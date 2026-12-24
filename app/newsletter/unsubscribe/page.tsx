import type { Metadata } from "next"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { NewsletterAction } from "@/components/blog/newsletter-action"
import { readToken } from "@/lib/newsletter"

export const metadata: Metadata = { title: "Jarida", robots: { index: false, follow: false } }

export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams
  const valid = !!readToken("unsubscribe", t)
  return (
    <main id="main" lang="sw" className="min-h-screen">
      <Navigation />
      <section className="container mx-auto max-w-2xl px-4 pb-24 pt-40 sm:px-6 sm:pt-52">
        <div className="glass glass-deep rounded-[2.5rem] p-8 sm:p-12">
          {valid ? (
            <NewsletterAction action="unsubscribe" token={t!} />
          ) : (
            <>
              <h1 className="font-serif text-4xl text-foreground">Kiungo si sahihi</h1>
              <p className="mt-4 text-muted-foreground">Kiungo hiki kimeharibika au kimekwisha muda. Tafadhali tumia kiungo kutoka kwenye barua pepe yako, au tuandikie kupitia ukurasa wa mawasiliano.</p>
            </>
          )}
        </div>
      </section>
      <Footer />
    </main>
  )
}
