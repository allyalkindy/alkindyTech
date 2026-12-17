"use client"

// Flashcard review built from the key terms and revision questions, scheduled
// with simple spaced repetition (see storage.ts).

import { useCallback, useEffect, useMemo, useState } from "react"
import { Check, Flame, RotateCcw, Trophy } from "lucide-react"
import type { StudyNotesResponse } from "@/lib/study-notes/types"
import { Confetti } from "./confetti"
import {
  buildCards,
  dueCards,
  gradeCard,
  loadCardStates,
  loadStreak,
  mastery,
  recordStudy,
  type Card,
  type CardStates,
} from "./storage"

interface Props {
  data: StudyNotesResponse
  storageKey: string
}

function nextReviewText(cards: Card[], states: CardStates): string {
  const times = cards.map((c) => states[c.id]?.due ?? 0)
  const days = Math.ceil((Math.min(...times) - Date.now()) / 86_400_000)
  if (days <= 0) return "Some cards are ready now."
  return days === 1 ? "Come back tomorrow for your next review." : `Next review in ${days} days.`
}

export function Flashcards({ data, storageKey }: Props) {
  const cards = useMemo(() => buildCards(data), [data])
  const [states, setStates] = useState<CardStates>(() => loadCardStates(storageKey))
  const [queue, setQueue] = useState<Card[]>(() => dueCards(cards, loadCardStates(storageKey)))
  const [total, setTotal] = useState(queue.length)
  const [flipped, setFlipped] = useState(false)
  const [streak, setStreak] = useState(() => loadStreak())

  const card = queue[0]

  const grade = useCallback(
    (knewIt: boolean) => {
      if (!card || !flipped) return
      setStates({ ...gradeCard(storageKey, card.id, knewIt) })
      setStreak(recordStudy())
      // Missed cards come round again before the session ends.
      setQueue((q) => (knewIt ? q.slice(1) : [...q.slice(1), q[0]]))
      setFlipped(false)
    },
    [card, flipped, storageKey],
  )

  const practiseAll = () => {
    setQueue(cards)
    setTotal(cards.length)
    setFlipped(false)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.closest("button, input, textarea, a")) return
      if (e.code === "Space") {
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (e.key === "1") grade(false)
      else if (e.key === "2") grade(true)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [grade])

  if (!cards.length) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        These notes have no terms or questions to make cards from.
      </div>
    )
  }

  const done = total - queue.length
  const score = mastery(cards, states)

  return (
    <div className="rounded-2xl border border-border bg-card shadow-professional p-5 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-muted-foreground">
        <span className="uppercase tracking-widest">Mastery {score}%</span>
        {streak > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-primary">
            <Flame className="w-3.5 h-3.5" /> {streak} day streak
          </span>
        )}
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100} aria-label="Mastery">
        <div className="h-full rounded-full bg-moss transition-[width] duration-500" style={{ width: `${score}%` }} />
      </div>

      {card ? (
        <>
          <p className="text-center text-xs text-muted-foreground tabular-nums">
            {done} of {total} done
          </p>
          <button
            // A new key per card stops the next answer flashing during the flip back.
            key={`${card.id}-${queue.length}`}
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="block w-full [perspective:1200px]"
            aria-label={flipped ? "Show the question" : "Show the answer"}
          >
            <span
              className={`grid min-h-[16rem] transition-transform duration-500 [transform-style:preserve-3d] ${
                flipped ? "[transform:rotateY(180deg)]" : ""
              }`}
            >
              <span
                aria-hidden={flipped}
                className="[grid-area:1/1] flex flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-background p-6 [backface-visibility:hidden]"
              >
                <span className="text-[11px] font-bold uppercase tracking-widest text-primary">{card.kind}</span>
                <span className="font-serif text-xl sm:text-2xl leading-snug text-foreground">{card.front}</span>
                <span className="text-xs text-muted-foreground">Tap to reveal</span>
              </span>
              <span
                aria-hidden={!flipped}
                className="[grid-area:1/1] flex flex-col items-center justify-center gap-4 rounded-2xl border border-moss/30 bg-moss/10 p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]"
              >
                <span className="text-[11px] font-bold uppercase tracking-widest text-moss">Answer</span>
                <span className="text-base sm:text-lg leading-relaxed text-foreground">{card.back}</span>
              </span>
            </span>
          </button>

          {flipped ? (
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => grade(false)} className="inline-flex items-center justify-center gap-2 rounded-full border border-border px-4 py-3 text-sm font-semibold text-foreground hover:bg-secondary transition-colors">
                <RotateCcw className="w-4 h-4" /> Again
              </button>
              <button type="button" onClick={() => grade(true)} className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-4 py-3 text-sm font-semibold text-background hover:opacity-90 transition-opacity">
                <Check className="w-4 h-4" /> Got it
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setFlipped(true)} className="w-full rounded-full bg-foreground px-4 py-3 text-sm font-semibold text-background hover:opacity-90 transition-opacity">
              Show answer
            </button>
          )}
          <p className="hidden lg:block text-center text-xs text-muted-foreground">
            Space to flip · 1 for Again · 2 for Got it
          </p>
        </>
      ) : (
        <div className="py-8 text-center">
          {total > 0 && <Confetti />}
          <Trophy className="mx-auto w-9 h-9 text-primary" />
          <h2 className="mt-4 font-serif text-2xl text-foreground">
            {total ? "Session complete" : "All caught up"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">{nextReviewText(cards, states)}</p>
          <button type="button" onClick={practiseAll} className="mt-6 inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary transition-colors">
            <RotateCcw className="w-4 h-4" /> Practise all {cards.length} cards
          </button>
        </div>
      )}
    </div>
  )
}
