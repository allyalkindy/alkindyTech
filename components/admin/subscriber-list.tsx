"use client"

import { useState } from "react"
import { Download, Search } from "lucide-react"
import type { SubscriberRow } from "@/lib/newsletter"

type Status = SubscriberRow["status"]
type Row = { email: string; status: Status; day: string }

const PAGE = 50
const filters: { id: Status | "all"; label: string }[] = [
  { id: "all", label: "Everyone" },
  { id: "confirmed", label: "Confirmed" },
  { id: "pending", label: "Waiting" },
  { id: "unsubscribed", label: "Unsubscribed" },
]
const did: Record<Status, string> = { confirmed: "Confirmed", pending: "Signed up", unsubscribed: "Unsubscribed" }
// Full, half and empty: the state reads without relying on colour.
const mark: Record<Status, string> = {
  confirmed: "bg-foreground",
  pending: "bg-[linear-gradient(90deg,hsl(var(--foreground))_50%,transparent_50%)]",
  unsubscribed: "",
}

export function SubscriberList({ rows }: { rows: Row[] }) {
  const [filter, setFilter] = useState<Status | "all">("all")
  const [query, setQuery] = useState("")
  const [limit, setLimit] = useState(PAGE)
  const q = query.trim().toLowerCase()
  const found = rows.filter((r) => (filter === "all" || r.status === filter) && r.email.includes(q))

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
        <div role="group" aria-label="Show" className="grid grid-cols-2 gap-2 sm:flex sm:w-full sm:flex-wrap">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => { setFilter(f.id); setLimit(PAGE) }}
              className={`inline-flex min-h-12 items-center justify-between gap-2 rounded-full border-2 px-4 font-semibold transition-colors ${filter === f.id ? "border-foreground bg-foreground text-background" : "border-foreground/20 hover:border-foreground"}`}
            >
              {f.label}
              <span className="font-normal tabular-nums">{f.id === "all" ? rows.length : rows.filter((r) => r.status === f.id).length}</span>
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search aria-hidden className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Find an email address"
            placeholder="Find an email"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setLimit(PAGE) }}
            className="h-12 w-full rounded-full border-2 border-foreground/20 bg-white pl-[3.25rem] pr-5 placeholder:text-muted-foreground hover:border-foreground"
          />
        </div>
        <a href="/api/admin/subscribers" download className="magnet inline-flex min-h-12 items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-[#C6F432] px-6 font-semibold text-[#0A0B10]">
          <Download aria-hidden className="h-5 w-5" /> Download all (CSV)
        </a>
      </div>

      <p role="status" className="sr-only">{found.length} shown</p>
      {found.length === 0 ? (
        <p className="mt-10 border-t-2 border-foreground pt-6 font-serif text-3xl">{q ? `No address here contains “${query.trim()}”.` : "Nobody in this group."}</p>
      ) : (
        <ul className="mt-8 border-t-2 border-foreground sm:mt-10">
          {found.slice(0, limit).map((r) => (
            <li key={r.email} className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 border-b border-foreground/15 py-4 sm:grid-cols-[auto_1fr_auto] sm:py-5">
              <span aria-hidden className={`h-3.5 w-3.5 translate-y-0.5 rounded-full border-2 border-foreground ${mark[r.status]}`} />
              <span className={`text-lg font-medium [overflow-wrap:anywhere] sm:text-xl ${r.status === "unsubscribed" ? "text-muted-foreground" : ""}`}>{r.email}</span>
              <span className="col-start-2 text-muted-foreground sm:col-start-3">
                {did[r.status]} {r.day}
              </span>
            </li>
          ))}
        </ul>
      )}
      {found.length > limit && (
        <button type="button" onClick={() => setLimit(limit + PAGE)} className="mt-8 min-h-12 rounded-full border-2 border-foreground px-7 font-semibold hover:bg-foreground hover:text-background">
          Show {Math.min(PAGE, found.length - limit)} more
        </button>
      )}
    </>
  )
}
