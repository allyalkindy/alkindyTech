"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, Search, X } from "lucide-react"
import { solutions } from "@/lib/solutions"
import { SolutionCard } from "./solution-card"

/** `visuals` are drawn on the server and passed in, one per tool. */
export function SolutionsGrid({ visuals }: { visuals: Record<string, React.ReactNode> }) {
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return solutions
    return solutions.filter((solution) =>
      [solution.title, solution.tagline, solution.description].some((field) =>
        field.toLowerCase().includes(q)
      )
    )
  }, [query])

  const isSearching = query.trim().length > 0

  return (
    <div>
      <div className="relative mb-8 max-w-sm">
        <Search className="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          aria-label="Search solutions"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search solutions…"
          className="w-full pl-11 pr-10 py-3 rounded-full border border-foreground/25 bg-card text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-shadow"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="border border-dashed border-border/70 rounded-2xl p-12 text-center">
          <p className="font-serif text-xl text-foreground mb-2">No solutions match &ldquo;{query}&rdquo;</p>
          <p className="text-sm text-muted-foreground mb-6">
            Try a different search, or clear it to see everything.
          </p>
          <button
            onClick={() => setQuery("")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:gap-x-12 lg:gap-y-20">
          {filtered.map((solution) => (
            <SolutionCard key={solution.slug} solution={solution} visual={visuals[solution.slug]} />
          ))}
        </div>
      )}

      {!isSearching && (
        <div className="mt-16 flex flex-col gap-5 border-t border-foreground/20 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-lg text-muted-foreground">
            <span className="font-serif text-4xl text-foreground">More on the way.</span>
            <br />
            Have an idea for a small, useful tool? Tell us about it.
          </p>
          <Link
            href="/contact#start"
            className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-full bg-foreground px-7 py-3.5 font-semibold text-background transition-colors hover:bg-moss hover:text-moss-foreground"
          >
            Suggest a tool <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  )
}
