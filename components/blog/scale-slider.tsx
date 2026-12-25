"use client"

import { useId, useState } from "react"
import type { Scale } from "@/lib/article"

const money = (n: number) => `Sh ${n.toLocaleString("en-US")}`

/** Slides between the writer's own figures, which grow evenly (checked in lib/article.ts). */
export function ScaleSlider({ unit, before, after, points }: Scale) {
  const id = useId()
  const first = points[0]
  const last = points[points.length - 1]
  const [n, setN] = useState(points[Math.floor(points.length / 2)].n)
  const amount = Math.round(first.amount + ((n - first.n) * (last.amount - first.amount)) / (last.n - first.n))
  const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase())

  return (
    <div data-skip className="reader-wide rounded-[2rem] bg-[#0A0B10] p-6 font-sans text-white sm:rounded-[2.5rem] sm:p-12">
      <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-14">
        <div>
          <label htmlFor={id} className="text-lg text-white/80">Sogeza uone hesabu ikibadilika</label>
          <p className="!mb-0 !mt-2 font-serif !text-[2.6rem] !leading-none sm:!text-[3.6rem]">
            {unit[0]} <span className="tabular-nums text-[#C6F432]">{n}</span> <span className="text-[0.55em] text-white/80">{unit[1]}</span>
          </p>
          <input
            id={id}
            type="range"
            min={first.n}
            max={last.n}
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
            aria-valuetext={`${unit[0]} ${n} ${unit[1]}: ${before} ${money(amount)} ${after}`}
            className="mt-7 w-full accent-[#C6F432]"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {points.map((p) => (
              <button
                key={p.n}
                type="button"
                onClick={() => setN(p.n)}
                aria-pressed={p.n === n}
                className={`min-h-11 min-w-14 rounded-full border px-4 font-semibold tabular-nums transition-colors ${p.n === n ? "border-[#C6F432] bg-[#C6F432] text-[#0A0B10]" : "border-white/30 hover:border-white"}`}
              >
                {p.n}
              </button>
            ))}
          </div>
        </div>
        <div>
          {last.n <= 60 && (
            <div aria-hidden className="mb-8 grid grid-cols-10 gap-1.5 sm:gap-2">
              {Array.from({ length: last.n }, (_, i) => (
                <svg key={i} viewBox="0 0 20 20" className={`w-full transition-colors duration-200 ${i < n ? "text-[#C6F432]" : "text-white/15"}`} fill="currentColor">
                  <circle cx="10" cy="5.6" r="4.1" />
                  <path d="M2.5 19c0-4.6 3-7.6 7.5-7.6s7.5 3 7.5 7.6Z" />
                </svg>
              ))}
            </div>
          )}
          <p className="!my-0 !text-lg !leading-snug text-white/80">{cap(before)}</p>
          <p className="!my-1 font-serif !text-[2.7rem] !leading-none tabular-nums sm:!text-[3.4rem]">{money(amount)}</p>
          <p className="!my-0 !text-lg !leading-snug text-white/80">{after}</p>
        </div>
      </div>
    </div>
  )
}
