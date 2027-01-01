"use client"

import { useState } from "react"

interface Row {
  email: string
  name: string
  username: string
  joined: string
  seen: string
  streaks: number
  marks: number
}

const PAGE = 50
const columns = "sm:grid sm:grid-cols-[minmax(0,1fr)_7.5rem_7.5rem_5rem_5rem] sm:gap-x-6"

export function PeopleList({ rows }: { rows: Row[] }) {
  const [query, setQuery] = useState("")
  const [limit, setLimit] = useState(PAGE)
  const q = query.trim().toLowerCase()
  const found = rows.filter((r) => `${r.email} ${r.name} @${r.username}`.toLowerCase().includes(q))
  return (
    <>
      <input type="search" aria-label="Find a person by name, username or email" placeholder="Find a person" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(PAGE) }} className="h-12 w-full rounded-full border-2 border-foreground/20 bg-white px-5 placeholder:text-muted-foreground hover:border-foreground sm:max-w-sm" />
      <p role="status" className="sr-only">{found.length} shown</p>
      <div role="table" aria-label="People on codeMe" className="mt-8">
        <div role="row" className={`hidden border-b-2 border-foreground pb-3 font-semibold ${columns}`}>
          {["Person", "Joined", "Last opened", "Streaks", "Days"].map((h) => <span key={h} role="columnheader">{h}</span>)}
        </div>
        {found.slice(0, limit).map((r) => (
          <div key={r.email} role="row" className={`border-b border-foreground/15 py-4 ${columns} sm:items-baseline`}>
            <span role="cell" className="block [overflow-wrap:anywhere]">
              <span className="block text-lg font-medium">{r.name || r.email}</span>
              {r.name && <span className="block text-muted-foreground">@{r.username}, {r.email}</span>}
            </span>
            <span role="cell" className="mr-4 inline-block text-muted-foreground"><span className="sm:sr-only">Joined </span>{r.joined}</span>
            <span role="cell" className="mr-4 inline-block text-muted-foreground"><span className="sm:sr-only">Opened </span>{r.seen}</span>
            <span role="cell" className="mr-4 inline-block tabular-nums">{r.streaks}<span className="sm:sr-only"> {r.streaks === 1 ? "streak" : "streaks"}</span></span>
            <span role="cell" className="inline-block tabular-nums">{r.marks}<span className="sm:sr-only"> {r.marks === 1 ? "day" : "days"}</span></span>
          </div>
        ))}
      </div>
      {found.length === 0 && <p className="font-serif text-3xl">Nobody here matches “{query.trim()}”.</p>}
      {found.length > limit && <button type="button" onClick={() => setLimit(limit + PAGE)} className="mt-8 min-h-12 rounded-full border-2 border-foreground px-7 font-semibold hover:bg-foreground hover:text-background">Show {Math.min(PAGE, found.length - limit)} more</button>}
    </>
  )
}
