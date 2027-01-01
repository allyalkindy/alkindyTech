"use client"

import { useRef, useState } from "react"
import { addDays, daysFrom, plural, weekday } from "@/lib/codeme/days"
import { Icon } from "./icons"
import { monthOf, YearMap } from "./map"

const arrow = "flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10 active:bg-white/10 disabled:opacity-30"

function Arrows({ of, back, next }: { of: string; back: (() => void) | false; next: (() => void) | false }) {
  return (
    <div className="-mr-3 flex">
      <button type="button" aria-label={`${of} before`} disabled={!back} onClick={back || undefined} className={arrow}><Icon name="caret-left" className="h-[18px] w-[18px]" /></button>
      <button type="button" aria-label={`${of} after`} disabled={!next} onClick={next || undefined} className={arrow}><Icon name="caret-right" className="h-[18px] w-[18px]" /></button>
    </div>
  )
}

const Heading = ({ title, done, narrow, children }: { title: string; done: number; /** One of three side by side: the count goes below. */ narrow?: boolean; children?: React.ReactNode }) => (
  <div className={`flex min-h-11 justify-between ${narrow ? "items-center xl:items-start" : "items-center"}`}>
    <div className={`flex items-baseline gap-x-2.5 whitespace-nowrap ${narrow ? "xl:block" : ""}`} aria-live="polite">
      <h2 className="cm-title whitespace-nowrap text-[17px] lg:text-lg">{title}</h2>
      <p className="text-[13px] text-[var(--soft)]">{plural(done, "day")} done</p>
    </div>
    {children}
  </div>
)

/** Past days are locked, so nothing in a month can be pressed. */
function MonthGrid({ first, days, today }: { first: string; days: Set<string>; today: string }) {
  return (
    <div aria-hidden className="cm-month mt-1">
      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="is-head">{d}</span>)}
      {daysFrom(first, monthOf(first).next).map((day, i) => {
        const done = days.has(day)
        const on = weekday(day)
        const starts = on === 0 || day.endsWith("-01") || !days.has(addDays(day, -1))
        const ends = on === 6 || addDays(day, 1).endsWith("-01") || !days.has(addDays(day, 1))
        return (
          <span
            key={day}
            style={i === 0 ? { gridColumnStart: on + 1 } : undefined}
            className={`${done ? `is-done ${starts ? "is-first" : ""} ${ends ? "is-last" : ""}` : day > today ? "is-ahead" : ""} ${day === today ? "is-today" : ""}`}
          >
            {Number(day.slice(8))}
          </span>
        )
      })}
    </div>
  )
}

/** The month, and the whole year below it. */
export function Calendar({ days, today, trio }: { days: Set<string>; today: string; /** Show the months around it too, on wide screens. */ trio?: boolean }) {
  const [shown, setShown] = useState("")
  const [back, setBack] = useState(false)
  const touch = useRef<{ x: number; y: number } | null>(null)

  const thisYear = Number(today.slice(0, 4))
  const month = monthOf(shown && shown <= today ? shown : today)
  const year = Number(month.first.slice(0, 4))
  const doneIn = (start: string) => Array.from(days).filter((d) => d.startsWith(start)).length
  const go = (day: string) => {
    setBack(day < month.first)
    setShown(day)
  }
  const before = month.first > `${thisYear - 1}-01-01` && (() => go(month.previous))
  const after = month.next <= today && (() => go(month.next))

  return (
    <div>
      <div
        className={`cm-swipe ${trio ? "grid gap-8 xl:grid-cols-3" : ""}`}
        onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }}
        onTouchEnd={(e) => {
          // A swipe sideways turns the page, as in any phone calendar.
          if (!touch.current) return
          const x = e.changedTouches[0].clientX - touch.current.x
          const y = e.changedTouches[0].clientY - touch.current.y
          touch.current = null
          const turn = x > 0 ? before : after
          if (turn && Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) turn()
        }}
      >
        {(trio ? [month.previous, month.first, month.next] : [month.first]).map((first, at, all) => {
          const { title } = monthOf(first)
          const main = first === month.first
          const arrows = <Arrows of="Month" back={before} next={after} />
          return (
            // Six weeks tall, so the year below never moves.
            <section key={at} aria-label={title} className={`min-h-[19.5rem] overflow-x-clip ${trio ? "lg:min-h-[22rem]" : ""} ${main ? "" : "hidden xl:block"}`}>
              <Heading title={title} done={doneIn(first.slice(0, 7))} narrow={trio}>
                {main && <div className={trio ? "xl:hidden" : ""}>{arrows}</div>}
                {trio && at === all.length - 1 && arrows}
              </Heading>
              <div key={first} data-back={back} className="cm-month-page"><MonthGrid first={first} days={days} today={today} /></div>
            </section>
          )
        })}
      </div>
      <section aria-label={`The year ${year}`} className={`mt-3 border-t border-[var(--line)] pt-2 ${trio ? "lg:mt-8 lg:pt-6" : ""}`}>
        <Heading title={String(year)} done={doneIn(String(year))}>
          <Arrows of="Year" back={year === thisYear && (() => go(`${year - 1}-12-01`))} next={year < thisYear && (() => go(today))} />
        </Heading>
        <div className="mt-2"><YearMap year={year} days={days} today={today} onPick={go} wide={!!trio} /></div>
      </section>
    </div>
  )
}
