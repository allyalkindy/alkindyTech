import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { adminDay, AdminPage, people } from "@/components/admin/shell"
import { requireAdmin } from "@/lib/admin-auth"
import { listPeople, totals } from "@/lib/codeme/store"
import { listSubscribers } from "@/lib/newsletter"

export const metadata: Metadata = { title: "Overview | Admin", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

const did = { confirmed: "confirmed the newsletter", pending: "signed up for the newsletter", unsubscribed: "left the newsletter" }

export default async function Overview() {
  await requireAdmin()
  // One part failing must not hide the other.
  const [letter, app] = await Promise.allSettled([listSubscribers(), Promise.all([totals(), listPeople()])])
  for (const r of [letter, app]) if (r.status === "rejected") console.error("ADMIN_OVERVIEW_FAILED:", r.reason instanceof Error ? r.reason.message : r.reason)
  const subscribers = letter.status === "fulfilled" ? letter.value : null
  const [sums, users] = app.status === "fulfilled" ? app.value : [null, null]

  const parts = [
    { name: "Newsletter", href: "/admin/newsletter", line: subscribers ? `${people(subscribers.filter((s) => s.status === "confirmed").length)} on the list` : "Didn’t load" },
    { name: "codeMe", href: "/admin/codeme", line: sums ? `${people(sums.people)} joined, ${sums.active} active this week` : "Didn’t load" },
  ]
  const events = [
    ...(subscribers ?? []).map((s) => ({ who: s.email, what: did[s.status], at: Date.parse(s.at) })),
    ...(users ?? []).map((u) => ({ who: u.email, what: "joined codeMe", at: Date.parse(u.joined) })),
  ].sort((a, b) => b.at - a.at).slice(0, 12)

  return (
    <AdminPage title="What’s happening">
      <ul className="border-t-2 border-foreground">
        {parts.map((p) => (
          <li key={p.href} className="border-b border-foreground/15">
            <Link href={p.href} className="group grid gap-x-8 py-5 sm:grid-cols-[14rem_1fr_auto] sm:items-baseline sm:py-6">
              <span className="font-serif text-3xl">{p.name}</span>
              <span className="text-lg sm:text-xl">{p.line}</span>
              <ArrowRight aria-hidden className="hidden h-6 w-6 self-center transition-transform group-hover:translate-x-1.5 sm:block" />
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mt-12 font-serif text-3xl sm:mt-16 sm:text-4xl">Latest</h2>
      {events.length === 0 ? (
        <p className="mt-3 text-lg text-muted-foreground">New sign-ups will show here.</p>
      ) : (
        <ul className="mt-4">
          {events.map((e) => (
            <li key={`${e.who}${e.what}`} className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-foreground/15 py-3.5 text-lg">
              <span className="[overflow-wrap:anywhere]"><strong className="font-semibold">{e.who}</strong> {e.what}</span>
              <span className="text-base text-muted-foreground">{adminDay.format(e.at)}</span>
            </li>
          ))}
        </ul>
      )}
    </AdminPage>
  )
}
