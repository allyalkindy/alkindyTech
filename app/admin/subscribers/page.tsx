import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import Link from "next/link"
import { SubscriberList } from "@/components/admin/subscriber-list"
import { Logo } from "@/components/site/logo"
import { ErrorPanel } from "@/components/site/error-panel"
import { ADMIN_COOKIE, validSession } from "@/lib/admin-auth"
import { listSubscribers, type SubscriberRow } from "@/lib/newsletter"

export const metadata: Metadata = { title: "Subscribers", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Dar_es_Salaam" })
const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`

export default async function SubscribersPage() {
  if (!validSession((await cookies()).get(ADMIN_COOKIE)?.value)) redirect("/admin/login")
  let rows: SubscriberRow[] | null = null
  try {
    rows = await listSubscribers()
  } catch (err) {
    console.error("ADMIN_SUBSCRIBERS_FAILED:", err instanceof Error ? err.message : err)
  }
  const count = (s: SubscriberRow["status"]) => rows?.filter((r) => r.status === s).length ?? 0
  const [confirmed, pending, left] = [count("confirmed"), count("pending"), count("unsubscribed")]

  return (
    <main id="main" className="flex min-h-svh flex-col bg-background">
      <div className="container mx-auto w-full max-w-[84rem] px-4 pb-12 pt-4 sm:px-6 sm:pb-16 sm:pt-6">
        <header className="flex items-center justify-between gap-4">
          <Logo className="[&>span:first-child]:text-primary" />
          <form method="post" action="/api/admin/logout">
            <button className="min-h-11 px-2 font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-moss">Log out</button>
          </form>
        </header>
        <h1 className="mt-12 max-w-[13em] font-serif text-[3rem] leading-[1.02] tracking-[-0.02em] sm:mt-20 sm:text-7xl lg:text-[6rem]">
          {!rows ? (
            "Subscribers"
          ) : confirmed ? (
            <>
              <span className="text-moss">{people(confirmed)}</span> {confirmed === 1 ? "gets" : "get"} your posts by email.
            </>
          ) : (
            "Nobody gets your posts by email yet."
          )}
        </h1>
        {(pending > 0 || left > 0) && (
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            {pending > 0 && `${people(pending)} signed up but ${pending === 1 ? "hasn't" : "haven't"} clicked the link in our email, so they get nothing yet. `}
            {left > 0 && `${people(left)} unsubscribed.`}
          </p>
        )}
      </div>

      <section aria-label="Subscriber list" className="sheet paper flex-1 !rounded-b-none py-8 sm:py-14">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          {!rows ? (
            <ErrorPanel
              help={false}
              problem={{
                kind: "busy",
                title: "The list didn't load",
                detail: "The database that keeps your subscribers didn't answer. Nobody has been lost.",
                tips: ["Wait a minute, then open this page again.", "If it keeps happening, check that the Upstash database is running."],
                code: "SUBSCRIBERS",
              }}
            >
              <a href="/admin/subscribers" className="inline-flex min-h-12 items-center rounded-full bg-[#0A0B10] px-6 font-semibold text-white">Open it again</a>
            </ErrorPanel>
          ) : rows.length === 0 ? (
            <div className="max-w-xl">
              <h2 className="font-serif text-4xl leading-tight">The sign-up form is on your blog.</h2>
              <p className="mt-3 text-lg leading-relaxed text-muted-foreground">Share a post, and everyone who joins will be listed here.</p>
              <Link href="/blog" className="magnet mt-6 inline-flex min-h-12 items-center rounded-full bg-foreground px-7 font-semibold text-background">Open the blog</Link>
            </div>
          ) : (
            <SubscriberList rows={rows.map((r) => ({ email: r.email, status: r.status, day: day.format(new Date(r.at)) }))} />
          )}
        </div>
      </section>
    </main>
  )
}
