"use client"

// "Your notes" shelf shown under the form: reopen saved notes instantly and
// see which decks have cards waiting.

import { Flame, Trash2 } from "lucide-react"
import { NOTE_STYLES } from "@/lib/study-notes/types"
import { buildCards, dueCards, loadCardStates, mastery, type SavedNotes } from "./storage"

interface Props {
  items: SavedNotes[]
  streak: number
  onOpen: (item: SavedNotes, tab: "notes" | "cards") => void
  onRemove: (key: string) => void
}

export function Library({ items, streak, onOpen, onRemove }: Props) {
  if (!items.length) return null
  return (
    <section aria-labelledby="library-heading" className="space-y-4 pt-4">
      <div className="flex items-end justify-between gap-3">
        <h2 id="library-heading" className="font-serif text-2xl text-foreground">
          Your notes
        </h2>
        {streak > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Flame className="w-3.5 h-3.5" /> {streak} day streak
          </span>
        )}
      </div>
      <ul className="space-y-3">
        {items.map((item) => {
          const cards = buildCards(item.data)
          const states = loadCardStates(item.key)
          const due = dueCards(cards, states).length
          return (
            <li key={item.key} className="flex items-center gap-3 sm:gap-4 rounded-2xl border border-border bg-card p-3 hover:border-primary/40 transition-colors">
              <button type="button" onClick={() => onOpen(item, "notes")} className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4 text-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.data.video.thumbnail} alt="" loading="lazy" className="h-14 w-20 sm:w-24 shrink-0 rounded-xl bg-muted object-cover" />
                <span className="min-w-0">
                  <span className="line-clamp-2 text-sm font-semibold text-foreground">{item.data.notes.title}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {NOTE_STYLES[item.data.style]?.label} · {mastery(cards, states)}% mastered
                  </span>
                </span>
              </button>
              {due > 0 && (
                <button type="button" onClick={() => onOpen(item, "cards")} className="shrink-0 rounded-full bg-moss/15 px-3 py-1.5 text-xs font-semibold text-moss hover:bg-moss/25 transition-colors">
                  Review {due}
                </button>
              )}
              <button type="button" onClick={() => onRemove(item.key)} aria-label={`Delete notes: ${item.data.notes.title}`} className="shrink-0 rounded-full p-2 text-muted-foreground hover:text-destructive transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          )
        })}
      </ul>
      <p className="text-xs text-muted-foreground">Saved on this device only.</p>
    </section>
  )
}
