// Days are plain "2027-01-31" strings in the person's own time zone, so a mark
// made at 11 pm stays on that day wherever the server is.

export const NAME_MAX = 40
export const MAX_STREAKS = 20

export interface Streak {
  id: string
  name: string
  /** Missing on goals made before goals had pictures. */
  icon: string | null
  days: string[]
}

const MS = 86_400_000
const num = (day: string) => Date.parse(`${day}T00:00:00Z`)
export const addDays = (day: string, n: number) => new Date(num(day) + n * MS).toISOString().slice(0, 10)
export const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(num(v)) && addDays(v, 0) === v
/** Monday is 0. */
export const weekday = (day: string) => (new Date(num(day)).getUTCDay() + 6) % 7

export function localToday(now = new Date()) {
  const two = (n: number) => String(n).padStart(2, "0")
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`
}

/** Every day of a year or month: daysFrom("2027-01-01", "2027-02-01"). */
export function daysFrom(start: string, before: string) {
  const out: string[] = []
  for (let d = start; d < before; d = addDays(d, 1)) out.push(d)
  return out
}

/** Days in a row up to today. An unmarked today doesn't break it until tomorrow. */
export function currentRun(days: Set<string>, today: string) {
  let day = days.has(today) ? today : addDays(today, -1)
  let run = 0
  while (days.has(day)) {
    run++
    day = addDays(day, -1)
  }
  return run
}

export function bestRun(days: Set<string>) {
  let best = 0
  for (const day of Array.from(days)) {
    if (days.has(addDays(day, -1))) continue // not the first day of a run
    let run = 1
    while (days.has(addDays(day, run))) run++
    if (run > best) best = run
  }
  return best
}

const MILESTONES = [3, 7, 14, 30, 50, 100, 200, 365, 500]
/** The next number of days in a row worth reaching. */
export const nextMilestone = (run: number) => MILESTONES.find((m) => m > run) ?? (Math.floor(run / 500) + 1) * 500

const say = (day: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(num(day))
export const longDay = (day: string) => say(day, { weekday: "long", day: "numeric", month: "long" })
export const monthName = (day: string) => say(day, { month: "long" })
export const shortMonth = (day: string) => say(day, { month: "short" })
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`
