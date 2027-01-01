import type { Metadata } from "next"
import Link from "next/link"
import { SubscriberList } from "@/components/admin/subscriber-list"
import { ErrorPanel } from "@/components/site/error-panel"
import { AdminPage } from "@/components/admin/shell"
import { requireAdmin } from "@/lib/admin-auth"
import { listSubscribers, type SubscriberRow } from "@/lib/newsletter"

export const metadata: Metadata = { title: "Newsletter | Admin", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Dar_es_Salaam" })
const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`

export default async function NewsletterAdmin() {
  await requireAdmin()
  let rows: SubscriberRow[] | null = null
  try {
    rows = await listSubscribers()
  } catch (err) {
    console.error("ADMIN_SUBSCRIBERS_FAILED:", err instanceof Error ? err.message : err)
  }
  const count = (s: SubscriberRow["status"]) => rows?.filter((r) => r.status === s).length ?? 0
  const [confirmed, pending, left] = [count("confirmed"), count("pending"), count("unsubscribed")]

  return (
    <AdminPage
      title={
        <>
          {!rows ? (
            "Newsletter"
          ) : confirmed ? (
            <>
              <span className="text-moss">{people(confirmed)}</span> {confirmed === 1 ? "gets" : "get"} your posts by email.
            </>
          ) : (
            "Nobody gets your posts by email yet."
          )}
        </>
      }
      note={
        <>
          {(pending > 0 || left > 0) && (
            <p>
              {pending > 0 && `${people(pending)} signed up but ${pending === 1 ? "hasn't" : "haven't"} clicked the link in our email, so they get nothing yet. `}
              {left > 0 && `${people(left)} unsubscribed.`}
            </p>
          )}
        </>
      }
    >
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
          <a href="/admin/newsletter" className="inline-flex min-h-12 items-center rounded-full bg-[#0A0B10] px-6 font-semibold text-white">Open it again</a>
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
    </AdminPage>
  )
}
