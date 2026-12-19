"use client"

import { useEffect, useState } from "react"

const places = [
  { city: "Dar es Salaam", zone: "Africa/Dar_es_Salaam" },
  { city: "Port Orchard", zone: "America/Los_Angeles" },
]

// Live clocks for the two ends of the line: where we are, and a client.
export function LocalTimes() {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    setNow(new Date())
    const timer = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(timer)
  }, [])

  return (
    <dl className="flex flex-wrap gap-x-7 gap-y-2">
      {places.map((p) => (
        <div key={p.city} className="flex items-center gap-2.5">
          <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-moss" />
          <dt className="text-xs text-muted-foreground">{p.city}</dt>
          <dd className="font-serif text-base tabular-nums text-foreground">
            {now ? now.toLocaleTimeString("en-GB", { timeZone: p.zone, hour: "2-digit", minute: "2-digit" }) : "--:--"}
          </dd>
        </div>
      ))}
    </dl>
  )
}
