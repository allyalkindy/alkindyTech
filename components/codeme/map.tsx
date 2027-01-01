import { addDays, daysFrom, monthName, shortMonth, weekday } from "@/lib/codeme/days"

const STEP = 12
const SIZE = 10
const TOP = 18

interface Props {
  start: string
  /** The first day that is not shown. */
  before: string
  days: Set<string>
  today: string
  label: string
  className?: string
  onPick?: (day: string) => void
}

/** Weeks as columns and Monday to Sunday as rows, like the GitHub calendar. */
export function DayMap({ start, before, days, today, label, className = "", onPick }: Props) {
  const offset = weekday(start)
  const all = daysFrom(start, before)
  const columns = Math.ceil((all.length + offset) / 7)
  return (
    <svg
      viewBox={`-1 0 ${columns * STEP} ${TOP + 7 * STEP}`}
      role="img"
      aria-label={label}
      className={`cm-map block h-auto w-full ${onPick ? "cursor-pointer" : ""} ${className}`}
      onClick={onPick && ((e) => {
        const day = (e.target as Element).getAttribute("data-day")
        if (day && day <= today) onPick(day)
      })}
    >
      {all.map((day, i) => {
        const at = i + offset
        const column = Math.floor(at / 7)
        return (
          <g key={day}>
            {day.endsWith("-01") && column < columns - 2 && <text x={column * STEP} y={10} className={day.slice(0, 7) === today.slice(0, 7) ? "cm-this" : ""}>{shortMonth(day)}</text>}
            <rect
              data-day={day}
              x={column * STEP}
              y={TOP + (at % 7) * STEP}
              width={SIZE}
              height={SIZE}
              rx={2.5}
              className={`${days.has(day) ? "cm-done" : day > today ? "cm-ahead" : "cm-missed"} ${day === today ? "cm-now" : ""}`}
            />
          </g>
        )
      })}
    </svg>
  )
}

/** A whole year: one strip on wide screens, two halves on a phone. */
export function YearMap({ year, wide = true, ...rest }: Omit<Props, "start" | "before" | "label"> & { year: number; wide?: boolean }) {
  const marked = Array.from(rest.days).filter((d) => d.startsWith(`${year}-`)).length
  const label = `${year}: ${marked} ${marked === 1 ? "day" : "days"} marked`
  const [jan, jul, next] = [`${year}-01-01`, `${year}-07-01`, `${year + 1}-01-01`]
  return (
    <>
      <div className={`space-y-4 ${wide ? "lg:hidden" : ""}`}>
        <DayMap {...rest} start={jan} before={jul} label={`${label}. January to June.`} />
        <DayMap {...rest} start={jul} before={next} label={`${label}. July to December.`} />
      </div>
      {wide && <DayMap {...rest} start={jan} before={next} label={label} className="hidden lg:block" />}
    </>
  )
}

/** Last month, this month and next month in one unbroken map. */
export function ThreeMonths({ days, today, className }: { days: Set<string>; today: string; className?: string }) {
  const now = monthOf(today)
  const done = [now.previous, now.first, now.next].map((m) => `${monthName(m)}: ${Array.from(days).filter((d) => d.startsWith(m.slice(0, 7))).length}`)
  return <DayMap start={now.previous} before={monthOf(now.next).next} days={days} today={today} label={`Days done. ${done.join(", ")}.`} className={className} />
}

export function monthOf(day: string) {
  const first = `${day.slice(0, 7)}-01`
  const next = `${addDays(first, 31).slice(0, 7)}-01`
  return { first, next, previous: `${addDays(first, -1).slice(0, 7)}-01`, title: `${monthName(first)} ${first.slice(0, 4)}` }
}
