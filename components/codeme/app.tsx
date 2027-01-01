"use client"

import { useCallback, useEffect, useLayoutEffect, useState } from "react"
import { currentRun } from "@/lib/codeme/days"
import { guessIcon, isGoalIcon } from "@/lib/codeme/goals"
import { Auth } from "./auth"
import { Calendar } from "./calendar"
import { Problem } from "./form"
import { Icon } from "./icons"
import { useInstall } from "./install"
import { Account, AccountSheet, DeleteAccountSheet, EditSheet, FirstStreak, NewSheet, ProfileSheet, Switcher, type Goal } from "./sheets"
import { daysOf, mark, select, start, useCodeMe } from "./store"
import { Burst, GoalName, PanelShape, TabBar, TodayPanel, Wordmark, type Tab } from "./today"
import "./codeme.css"

type Open = { sheet: "new" | "account" | "profile" | "delete" } | { sheet: "edit"; id: string } | { sheet: "switch"; under: DOMRect }

export function CodeMeApp() {
  const state = useCodeMe()
  const install = useInstall()
  const [tab, setTab] = useState<Tab>("today")
  const [open, setOpen] = useState<Open | null>(null)
  const [burst, setBurst] = useState<DOMRect | null>(null)
  const close = useCallback(() => setOpen(null), [])
  useLayoutEffect(() => start(), []) // before the first paint, so what this device remembers shows at once

  const { status, streaks, pending, today } = state
  useEffect(() => {
    // Logging out leaves no window or tab open for the next person.
    if (status === "out") {
      setOpen(null)
      setTab("today")
    }
  }, [status])

  const loading = status === "loading" || !today
  if (loading || status === "out")
    return (
      <>
        {loading && (
          <div key="known" className="cm-known">
            <div className="cm-app">
              <p role="status" className="sr-only">Opening your streaks</p>
              <div className="cm-tab is-today"><PanelShape /></div>
              <TabBar label="codeMe" tab="today" show={["today", "calendar", "account"]} onTab={() => {}} />
            </div>
          </div>
        )}
        <div key="new" className={loading ? "cm-new" : ""}><Auth known={loading ? "" : state.email} /></div>
      </>
    )
  const streak = streaks.find((s) => s.id === state.selected) ?? streaks[0]
  const days = streak ? daysOf(streak, pending) : new Set<string>()
  const done = days.has(today)
  const goals: Goal[] = streaks.map((s) => {
    const own = daysOf(s, pending)
    return { id: s.id, name: s.name, icon: isGoalIcon(s.icon) ? s.icon : guessIcon(s.name), done: own.has(today), run: currentRun(own, today), marked: own.size }
  })
  const edited = open?.sheet === "edit" && goals.find((g) => g.id === open.id)
  const goal = goals.find((g) => g.id === streak?.id)
  const title = (under?: string) => goal && <GoalName name={goal.name} icon={goal.icon} done={goal.done} under={under} open={open?.sheet === "switch"} onOpen={(from) => setOpen({ sheet: "switch", under: from })} />
  const finished = goals.filter((g) => g.done).length
  const person = { name: state.name, username: state.username, email: state.email }
  const account = { person, install, onEdit: () => setOpen({ sheet: "profile" }), onDelete: () => setOpen({ sheet: "delete" }) }
  const shown = streak || tab === "account" ? tab : "today"

  return (
    <>
      <div className="cm-app">
        <div hidden={shown !== "today"} className="cm-tab is-today">
          {streak ? (
            <TodayPanel
              key={streak.id}
              days={days}
              today={today}
              name={streak.name}
              username={state.username}
              header={
                <div className="flex items-center justify-between gap-3">
                  <h1 className="min-w-0">{title()}</h1>
                  {goals.length > 1 && (
                    <p className={`flex shrink-0 items-center gap-1 text-[12.5px] font-semibold tabular-nums ${finished === goals.length ? "text-[#5fe381]" : "text-[var(--soft)]"}`}>
                      <Icon name="check-square-fill" className="h-4 w-4" />{finished} of {goals.length}<span className="sr-only"> streaks done today</span>
                    </p>
                  )}
                </div>
              }
              onToggle={(from) => { if (mark(streak.id, !done) && !done) setBurst(from) }}
            >
              {state.waiting && <p role="status" className="mt-3 text-[13px] font-medium">Saved on this device. It will sync when you’re online.</p>}
              {state.refused && <div className="mt-3"><Problem>That mark wasn’t saved. Check the date and time on this device.</Problem></div>}
            </TodayPanel>
          ) : (
            <FirstStreak name={state.name} onOwn={() => setOpen({ sheet: "new" })} />
          )}
        </div>

        <div hidden={shown !== "calendar"} className="cm-tab px-4 pb-5 pt-2 lg:p-0">
          <div className="hidden items-center justify-between pb-6 lg:flex">
            <p className="text-2xl"><Wordmark /></p>
            <button type="button" aria-label="Your account" onClick={() => setOpen({ sheet: "account" })} className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"><Icon name="user-circle" className="h-7 w-7" /></button>
          </div>
          {streak && (
            <>
              <div className="mb-2 lg:hidden">{title(goal!.run ? `${goal!.run} ${goal!.run === 1 ? "day" : "days"} in a row` : "No streak yet")}</div>
              <Calendar key={streak.id} days={days} today={today} trio />
            </>
          )}
        </div>

        <div hidden={shown !== "account"} className="cm-tab is-phone px-4 pb-6 pt-2">
          <h1 className="cm-title flex min-h-11 items-center text-[22px]">Account</h1>
          <div className="mt-1.5"><Account {...account} /></div>
        </div>

        <TabBar label="codeMe" tab={shown} show={streak ? ["today", "calendar", "account"] : ["today", "account"]} onTab={setTab} />
        {burst && <Burst from={burst} onEnd={() => setBurst(null)} />}
      </div>

      {open?.sheet === "switch" && streak && (
        <Switcher
          goals={goals}
          active={streak.id}
          under={open.under}
          onPick={(id) => { select(id); close() }}
          onEdit={(id) => setOpen({ sheet: "edit", id })}
          onNew={() => setOpen({ sheet: "new" })}
          onClose={close}
        />
      )}
      {open?.sheet === "new" && <NewSheet onClose={close} />}
      {edited && <EditSheet goal={edited} onClose={close} />}
      {open?.sheet === "account" && <AccountSheet {...account} onClose={close} />}
      {open?.sheet === "profile" && <ProfileSheet person={person} onClose={close} />}
      {open?.sheet === "delete" && <DeleteAccountSheet onClose={close} />}
    </>
  )
}
