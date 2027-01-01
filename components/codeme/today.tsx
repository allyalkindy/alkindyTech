"use client"

import { useLayoutEffect, useRef } from "react"
import { bestRun, currentRun, longDay, nextMilestone } from "@/lib/codeme/days"
import type { GoalIcon } from "@/lib/codeme/goals"
import { Icon, type IconName } from "./icons"
import { ThreeMonths } from "./map"

export const Wordmark = ({ className = "" }: { className?: string }) => (
  <span className={`cm-title whitespace-nowrap ${className}`}>code<span className="text-[var(--done)]">Me</span></span>
)

/** A goal's picture on its tile, green once today is done. */
export const GoalTile = ({ icon, done, className = "h-10 w-10 rounded-[12px]" }: { icon: GoalIcon; done: boolean; className?: string }) => (
  <span className={`flex shrink-0 items-center justify-center transition-colors duration-300 ${done ? "bg-[#1b4a2a] text-[#5fe381]" : "bg-[#222738] text-[#c9cfe2]"} ${className}`}>
    <Icon name={icon} className="h-[55%] w-[55%]" />
  </span>
)

/** The goal, which opens the list of goals. */
export function GoalName({ name, icon, done, under, open, onOpen }: { name: string; icon: GoalIcon; done: boolean; /** A small line below the name. */ under?: string; open?: boolean; onOpen?: (from: DOMRect) => void }) {
  const inside = (
    <>
      <GoalTile icon={icon} done={done} />
      <span className="min-w-0">
        <span className="flex items-center gap-1">
          <span className="cm-title text-[18px] leading-tight [overflow-wrap:anywhere] lg:text-xl">{name}</span>
          {onOpen && <Icon name="caret-down" className="mt-0.5 h-3.5 w-3.5 text-[var(--soft)]" />}
        </span>
        {under && <span className="block text-[12.5px] leading-snug text-[var(--soft)]">{under}</span>}
      </span>
    </>
  )
  if (!onOpen) return <div className="flex min-h-11 items-center gap-3">{inside}</div>
  return (
    <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={(e) => onOpen(e.currentTarget.getBoundingClientRect())} className="flex min-h-11 min-w-0 items-center gap-3 rounded-xl text-left active:opacity-60">
      {inside}
      <span className="sr-only">, choose another streak</span>
    </button>
  )
}

const Total = ({ icon, value, children }: { icon: IconName; value: number; children: React.ReactNode }) => (
  <div className="flex flex-1 flex-col-reverse justify-end rounded-[18px] bg-[var(--surface)] px-3.5 py-3">
    <dt className="text-[12.5px] leading-tight text-[var(--soft)]">{children}</dt>
    <dd className="flex items-center justify-between">
      <span className="cm-title text-[26px] leading-[1.2] tabular-nums">{value}</span>
      <Icon name={icon} className="h-[18px] w-[18px] text-[var(--soft)]" />
    </dd>
  </div>
)

const R = 92
const ROUND = 2 * Math.PI * R

/** Days in a row, inside a ring that fills towards the next milestone. */
function Ring({ run, goal, done }: { run: number; goal: number; done: boolean }) {
  const size = String(run).length
  return (
    <div className="cm-ring">
      <svg viewBox="0 0 200 200" aria-hidden className="absolute inset-0 -rotate-90">
        <circle cx="100" cy="100" r={R} fill="none" stroke="var(--surface)" strokeWidth="9" />
        <circle cx="100" cy="100" r={R} fill="none" stroke="var(--done)" strokeWidth="9" strokeLinecap="round" strokeDasharray={ROUND} strokeDashoffset={ROUND * (1 - run / goal)} opacity={run ? 1 : 0} className="cm-arc" />
      </svg>
      <Icon name="flame-fill" className={`h-[12%] w-[12%] transition-colors duration-500 ${done ? "text-[var(--done)]" : "text-[#4f5672]"}`} />
      <p aria-live="polite" className="text-center">
        <span className="cm-run cm-title" style={{ fontSize: `${size < 3 ? 37 : size === 3 ? 32 : 25}cqw` }}><span key={run}>{run}</span></span>
        <span className="block text-[13.5px] font-medium lg:text-[15px]">{run === 1 ? "day" : "days"} in a row</span>
      </p>
    </div>
  )
}

interface Props {
  days: Set<string>
  today: string
  name: string
  header: React.ReactNode
  username: string
  /** Gets the button's place on the screen, where the green starts. */
  onToggle: (from: DOMRect) => void
  children?: React.ReactNode
}

/** Everything about today on one screen that needs no scrolling. */
export function TodayPanel({ days, today, name, username, header, onToggle, children }: Props) {
  const done = days.has(today)
  const run = currentRun(days, today)
  const best = bestRun(days)
  // On the day a milestone is reached the ring stays full.
  const goal = done && nextMilestone(run - 1) === run ? run : nextMilestone(run)
  const year = today.slice(0, 4)
  const total = Array.from(days).filter((d) => d.startsWith(year)).length
  const date = longDay(today).replace(",", "")
  return (
    <div className="cm-panel" data-done={done}>
      {header}
      <dl className="mt-3.5 flex gap-2.5">
        <Total icon="calendar-check-fill" value={total}>{total === 1 ? "day" : "days"} done in {year}</Total>
        <Total icon="trophy-fill" value={best}>{best === 1 ? "day" : "days"}, longest streak</Total>
      </dl>

      <div className="my-auto flex flex-col items-center py-4">
        <Ring run={run} goal={goal} done={done} />
        {username && <p className="mt-3 text-[13.5px] font-medium text-[var(--soft)] lg:text-sm">@{username}</p>}
      </div>

      <ThreeMonths days={days} today={today} className="cm-recent shrink-0" />
      {children}
      <button
        type="button"
        aria-pressed={done}
        aria-label={`${name}, done on ${date}`}
        onClick={(e) => {
          navigator.vibrate?.(done ? 8 : 18)
          onToggle(e.currentTarget.getBoundingClientRect())
        }}
        className="cm-today mt-4"
      >
        {done && (
          <svg viewBox="0 0 24 24" aria-hidden>
            <path className="cm-tick" d="M4 12.5l5.5 5.5L20 6.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        <span>{done ? "Done" : "Mark done"}</span>
        <span className="cm-date">{date}</span>
      </button>
    </div>
  )
}

/** Green that spreads from the button over the whole screen, then clears. */
export function Burst({ from, onEnd }: { from: DOMRect; onEnd: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const box = ref.current!.getBoundingClientRect()
    const [x, y] = [from.left + from.width / 2 - box.left, from.top + from.height / 2 - box.top]
    const far = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y))
    for (const [key, value] of [["--x", x], ["--y", y], ["--far", far + 2]] as const) ref.current!.style.setProperty(key, `${Math.round(value)}px`)
  }, [from])
  return <div ref={ref} aria-hidden onAnimationEnd={onEnd} className="cm-burst" />
}

export type Tab = "today" | "calendar" | "account"

const tabs = [
  { id: "today", label: "Today", icon: "check-square" },
  { id: "calendar", label: "Calendar", icon: "calendar-dots" },
  { id: "account", label: "Account", icon: "user-circle" },
] as const

export const TabBar = ({ tab, show, label, onTab }: { tab: Tab; show: Tab[]; label: string; onTab: (tab: Tab) => void }) => (
  <nav aria-label={label} className="cm-tabs">
    {tabs.filter((t) => show.includes(t.id)).map(({ id, label: text, icon }) => (
      <button key={id} type="button" aria-current={tab === id ? "page" : undefined} onClick={() => onTab(id)}>
        <Icon name={tab === id ? `${icon}-fill` : icon} className="h-[22px] w-[22px]" />
        {text}
      </button>
    ))}
  </nav>
)

/** The Today screen without its numbers, for the moment before they are known. */
export const PanelShape = () => (
  <div className="cm-panel" aria-hidden>
    <div className="flex min-h-11 items-center gap-3"><div className="cm-bone h-10 w-10" /><div className="cm-bone h-4 w-32" /></div>
    <div className="mt-3.5 flex gap-2.5"><div className="h-[70px] flex-1 rounded-[18px] bg-[var(--surface)]" /><div className="h-[70px] flex-1 rounded-[18px] bg-[var(--surface)]" /></div>
    <div className="my-auto flex justify-center py-4"><div className="cm-ring rounded-full border-[10px] border-[var(--surface)]" /></div>
    <div className="cm-recent h-[135px] rounded-[18px] bg-[var(--surface)]" />
    <div className="mt-4 h-[52px] shrink-0 rounded-[17px] bg-[var(--surface)]" />
  </div>
)
