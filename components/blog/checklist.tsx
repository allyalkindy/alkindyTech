"use client"

import { Children, useEffect, useState } from "react"
import { Check } from "lucide-react"

/** Advice the reader can tick off. Ticks stay on their own device. */
export function Checklist({ id, total, children }: { id: string; total: number; children: React.ReactNode }) {
  const key = `checklist:${id}`
  const [done, setDone] = useState<number[]>([])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "[]")
      if (Array.isArray(saved)) setDone(saved.filter((n) => Number.isInteger(n) && n >= 0 && n < total))
    } catch {} // Private windows may refuse storage; ticking still works.
  }, [key, total])

  const toggle = (i: number) => {
    const next = done.includes(i) ? done.filter((n) => n !== i) : [...done, i]
    setDone(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {}
  }

  return (
    <div className="reader-out my-10 rounded-[2rem] bg-card p-3 sm:rounded-[2.5rem] sm:p-6">
      <p data-skip role="status" className="!my-0 px-4 pb-2 pt-4 font-sans !text-base font-semibold text-foreground">
        {done.length === total ? "Hongera! Umekamilisha zote." : done.length ? `Umefanya ${done.length} kati ya ${total}` : "Gusa kila moja ukishafanya."}
      </p>
      <ol>
        {Children.toArray(children).map((child, i) => {
          const on = done.includes(i)
          return (
            <li key={i}>
              <label className="flex cursor-pointer items-start gap-4 rounded-2xl p-4 transition-colors hover:bg-foreground/5 sm:gap-5">
                <input type="checkbox" checked={on} onChange={() => toggle(i)} className="peer sr-only" />
                <span
                  aria-hidden
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-sans text-sm font-bold transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring ${on ? "border-[#C6F432] bg-[#C6F432] text-[#0A0B10]" : "border-foreground/35 text-foreground"}`}
                >
                  {on ? <Check className="h-5 w-5" strokeWidth={3} /> : i + 1}
                </span>
                <span className={`transition-opacity ${on ? "opacity-60" : ""}`}>{child}</span>
              </label>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
