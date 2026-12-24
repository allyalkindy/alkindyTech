import type { Metadata } from "next"
import Link from "next/link"
import { CheckCircle2 } from "lucide-react"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { confirmSubscription, readToken } from "@/lib/newsletter"

export const metadata: Metadata = { title: "Jarida", robots: { index: false, follow: false } }

// Opening the emailed link is the confirmation: one click, no extra button.
// (Unsubscribe still asks for a button, so email scanners can't remove anyone.)
export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams
  const email = readToken("confirm", t)
  let done = false
  if (email) {
    try {
      await confirmSubscription(email)
      done = true
    } catch (err) {
      console.error("NEWSLETTER_CONFIRM_FAILED:", err instanceof Error ? err.message : err)
    }
  }
  return (
    <main id="main" lang="sw" className="min-h-screen">
      <Navigation />
      <section className="container mx-auto max-w-2xl px-4 pb-24 pt-40 sm:px-6 sm:pt-52">
        <div className="glass glass-deep rounded-[2.5rem] p-8 sm:p-12">
          {done ? (
            <div role="status">
              <CheckCircle2 className="h-10 w-10 text-moss" />
              <h1 className="mt-5 font-serif text-4xl text-foreground sm:text-5xl">Umethibitishwa.</h1>
              <p className="mt-4 text-muted-foreground">Karibu kwenye jarida la kindyTech. Makala yetu ijayo itakufikia kwa barua pepe.</p>
              <Link href="/blog" className="mt-8 inline-flex min-h-12 items-center rounded-full bg-moss px-8 py-3 font-semibold text-moss-foreground">
                Soma makala
              </Link>
            </div>
          ) : (
            <>
              <h1 className="font-serif text-4xl text-foreground">{email ? "Kuna tatizo" : "Kiungo si sahihi"}</h1>
              <p className="mt-4 text-muted-foreground">
                {email ? "Hatukuweza kukamilisha usajili. Tafadhali bonyeza kiungo tena baada ya muda mfupi." : "Kiungo hiki kimeharibika au kimekwisha muda. Tafadhali tumia kiungo kutoka kwenye barua pepe yako, au jiunge tena kwenye ukurasa wa blogu."}
              </p>
            </>
          )}
        </div>
      </section>
      <Footer />
    </main>
  )
}
