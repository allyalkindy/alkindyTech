"use client"

import { useEffect, useState } from "react"
import { addDays, localToday } from "@/lib/codeme/days"
import { Calendar } from "./calendar"
import { Burst, GoalName, PanelShape, TabBar, TodayPanel, type Tab } from "./today"
import "./codeme.css"

// The app's own screens with an example goal that stays on this page.
export function Demo() {
  const [today, setToday] = useState("")
  const [done, setDone] = useState(false)
  const [tab, setTab] = useState<Tab>("today")
  const [burst, setBurst] = useState<DOMRect | null>(null)
  useEffect(() => setToday(localToday()), [])

  const day = today || "2027-01-01"
  const days = new Set<string>()
  for (let i = 1; i <= 170; i++) if (i <= 11 || (i % 9 !== 3 && (i * 7) % 23 > 4 + i / 14)) days.add(addDays(day, -i))
  if (done) days.add(day)

  const title = <GoalName name="100 push-ups" icon="barbell" done={done} />

  return (
    <figure className="mx-auto w-full max-w-[23.5rem]">
      <div className="cm cm-phone text-white">
        {!today ? (
          <div className="min-h-0 flex-1"><PanelShape /></div>
        ) : tab === "today" ? (
          <div className="min-h-0 flex-1">
            <TodayPanel days={days} today={day} name="100 push-ups, example" username="yourname" header={title} onToggle={(from) => { setDone(!done); if (!done) setBurst(from) }} />
          </div>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-3 pt-2 [scrollbar-width:none]">
            {title}
            <Calendar days={days} today={day} />
          </div>
        )}
        <TabBar label="Example" tab={tab} show={["today", "calendar"]} onTab={setTab} />
        {burst && <Burst from={burst} onEnd={() => setBurst(null)} />}
      </div>
      <figcaption className="mt-4 text-balance text-center text-muted-foreground">This is the real app with an example goal. Try it.</figcaption>
    </figure>
  )
}
