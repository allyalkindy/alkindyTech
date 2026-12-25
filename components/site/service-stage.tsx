"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, ChevronDown } from "lucide-react"
import { scenes } from "./scenes"

type Item = { id: string; title: string; short: string }

// Pick a service on the left, see it on the right. On phones the picture opens
// underneath the name instead.
// The whole section takes the colour of the chosen service.
export function ServiceStage({ items, heading, children }: { items: Item[]; heading: React.ReactNode; children: React.ReactNode }) {
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(true)
  const current = items[active]
  const { bg, Scene } = scenes[current.id]

  return (
    <section
      id="services"
      style={{ background: bg }}
      className={`stage sheet section-y overflow-clip transition-colors duration-700 ${current.id === "ai" ? "" : "paper"}`}
    >
    <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
    {heading}
    <div className="mt-10 lg:mt-14 lg:grid lg:grid-cols-[1fr_1.3fr] lg:gap-10">
      <ul className="border-t border-foreground/25 lg:border-t-0">
        {items.map((s, i) => {
          const on = i === active
          const Art = scenes[s.id].Scene
          return (
            <li key={s.id} className="border-b border-foreground/25">
              <h3>
                <button
                  type="button"
                  aria-expanded={on && open}
                  aria-controls={`stage-${s.id}`}
                  onClick={() => {
                    setOpen(on ? !open : true)
                    setActive(i)
                  }}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && setActive(i)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                  className={`flex w-full items-center justify-between gap-4 py-4 text-left font-serif text-[1.9rem] leading-tight tracking-[-0.01em] transition-[color,padding] duration-300 sm:text-5xl lg:py-5 lg:text-[3.4rem] ${on ? "text-foreground lg:pl-5" : "text-foreground lg:text-foreground/70"}`}
                >
                  {s.title}
                  <ChevronDown aria-hidden className={`h-6 w-6 shrink-0 transition-transform lg:hidden ${on && open ? "rotate-180" : ""}`} />
                </button>
              </h3>
              <div id={`stage-${s.id}`} hidden={!(on && open)} className="pb-6 lg:hidden">
                <div className="-mx-2 aspect-[4/3]">
                  {on && open && <Art />}
                </div>
                <p className="mt-4 text-lg leading-relaxed text-foreground/85">{s.short}</p>
                <Link href={`/services#${s.id}`} className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-2 underline-offset-[6px]">
                  More about {s.title.replace(/^[WMC]/, (c) => c.toLowerCase())}
                </Link>
              </div>
            </li>
          )
        })}
      </ul>

      <div className="hidden lg:block">
        <div className="sticky top-28">
          <div className="-mr-6 aspect-[4/3] xl:-mr-14">
            <div key={current.id} className="menu-drop h-full w-full">
              <Scene />
            </div>
          </div>
          <div className="mt-6 flex items-start justify-between gap-8">
            <p className="max-w-md text-lg leading-relaxed text-foreground/85">{current.short}</p>
            <Link
              href={`/services#${current.id}`}
              aria-label={`More about ${current.title}`}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-colors hover:bg-moss hover:text-moss-foreground"
            >
              <ArrowRight aria-hidden className="h-6 w-6" />
            </Link>
          </div>
        </div>
      </div>
    </div>
    {children}
    </div>
    </section>
  )
}
