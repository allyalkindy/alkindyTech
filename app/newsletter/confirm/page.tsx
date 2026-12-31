import type { Metadata } from "next"
import Link from "next/link"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { LetterSheet, letterButton, letterText, letterTitle } from "@/components/blog/letter"
import { ErrorPanel } from "@/components/site/error-panel"
import { newsletterProblem } from "@/lib/errors"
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
      {done ? (
        <LetterSheet art="arrived">
          <div role="status">
            <h1 className={letterTitle}>Karibu!</h1>
            <p className={letterText}>Umejiunga na jarida la kindyTech. Tutakutumia makala mpya kwa barua pepe.</p>
          </div>
          <Link href="/blog" className={letterButton}>Soma makala</Link>
        </LetterSheet>
      ) : (
        <section className="mx-auto max-w-[80rem] px-4 pb-20 pt-28 sm:px-6 sm:pt-36">
          <ErrorPanel
            page
            lang="sw"
            problem={
              email
                ? { ...newsletterProblem, title: "Bado hujajiunga", detail: "Hatukuweza kumaliza usajili wako. Barua pepe yako iko sawa.", tips: ["Subiri dakika moja, kisha bonyeza tena kiungo kwenye barua pepe yetu."] }
                : { kind: "link", title: "Kiungo hiki hakifanyi kazi", detail: "Huenda hakijanakiliwa chote, au kimebadilika.", tips: ["Fungua barua pepe yetu, kisha bonyeza kitufe cha kuthibitisha.", "Huioni? Jiunge tena kwenye blogu, tutakutumia nyingine."], code: "JARIDA-KIUNGO" }
            }
          >
            {!email && <Link href="/blog#newsletter" className="inline-flex min-h-12 items-center rounded-full bg-[#0A0B10] px-6 font-semibold text-white">Jiunge tena</Link>}
          </ErrorPanel>
        </section>
      )}
      <Footer />
    </main>
  )
}
