import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { Download } from "lucide-react"
import { ADMIN_COOKIE, validSession } from "@/lib/admin-auth"
import { listSubscribers } from "@/lib/newsletter"

export const metadata: Metadata = { title: "Subscribers", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

const label = { confirmed: "Confirmed", pending: "Waiting to confirm", unsubscribed: "Unsubscribed" } as const
const tone = { confirmed: "bg-moss/15 text-moss", pending: "bg-white/10 text-muted-foreground", unsubscribed: "bg-destructive/15 text-destructive" } as const
const fmt = (iso: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dar_es_Salaam" }).format(new Date(iso))

export default async function SubscribersPage() {
  if (!validSession((await cookies()).get(ADMIN_COOKIE)?.value)) redirect("/admin/login")
  const rows = await listSubscribers()
  const count = (s: keyof typeof label) => rows.filter((r) => r.status === s).length

  return (
    <main id="main" className="container mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-4xl text-foreground sm:text-5xl">Subscribers</h1>
        <div className="flex gap-3">
          <a href="/api/admin/subscribers" className="glass inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-foreground">
            <Download className="h-4 w-4" /> Download CSV
          </a>
          <form method="post" action="/api/admin/logout">
            <button className="glass inline-flex min-h-11 items-center rounded-full px-5 py-2 text-sm font-semibold text-foreground">Log out</button>
          </form>
        </div>
      </div>

      <ul className="mt-8 grid gap-3 sm:grid-cols-3">
        {(Object.keys(label) as (keyof typeof label)[]).map((s) => (
          <li key={s} className="glass rounded-3xl p-5">
            <p className="font-serif text-4xl text-foreground">{count(s)}</p>
            <p className="mt-1 text-sm text-muted-foreground">{label[s]}</p>
          </li>
        ))}
      </ul>

      {rows.length === 0 ? (
        <p className="glass mt-8 rounded-3xl p-8 text-muted-foreground">No subscribers yet.</p>
      ) : (
        <div className="glass mt-8 overflow-x-auto rounded-3xl">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <caption className="sr-only">Newsletter subscribers, newest first</caption>
            <thead className="text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-4 font-semibold">Email</th>
                <th scope="col" className="px-5 py-4 font-semibold">Status</th>
                <th scope="col" className="px-5 py-4 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.email} className="border-t border-white/10">
                  <td className="px-5 py-3.5 text-foreground [overflow-wrap:anywhere]">{r.email}</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone[r.status]}`}>{label[r.status]}</span>
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground">{fmt(r.at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
