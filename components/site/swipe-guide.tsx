"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"

/** Under a row that swipes on phones: which panel this is, and a way on without swiping. */
export function SwipeGuide({ names }: { names: string[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const row = () => ref.current!.previousElementSibling as HTMLElement

  useEffect(() => {
    const el = row()
    const onScroll = () => {
      const middle = el.scrollLeft + el.clientWidth / 2
      const spots = Array.from(el.children as HTMLCollectionOf<HTMLElement>).map((c) => Math.abs(c.offsetLeft - el.offsetLeft + c.offsetWidth / 2 - middle))
      setAt(spots.indexOf(Math.min(...spots)))
    }
    el.addEventListener("scroll", onScroll, { passive: true })
    return () => el.removeEventListener("scroll", onScroll)
  }, [])

  const go = (i: number) => {
    const el = row()
    const c = el.children[i] as HTMLElement
    el.scrollTo({
      left: c.offsetLeft - el.offsetLeft - (el.clientWidth - c.offsetWidth) / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    })
  }

  const arrow = "flex h-12 w-12 items-center justify-center rounded-full border border-foreground/30 text-foreground transition-opacity disabled:opacity-35"
  return (
    <div ref={ref} className="mt-6 flex items-center gap-4 lg:hidden">
      <p className="flex-1 font-serif text-xl" aria-live="polite">
        {names[at]} <span className="ml-1 font-sans text-base text-muted-foreground">{at + 1} of {names.length}</span>
      </p>
      <button type="button" aria-label="Previous project" disabled={at === 0} onClick={() => go(at - 1)} className={arrow}>
        <ArrowLeft aria-hidden className="h-5 w-5" />
      </button>
      <button type="button" aria-label="Next project" disabled={at === names.length - 1} onClick={() => go(at + 1)} className={arrow}>
        <ArrowRight aria-hidden className="h-5 w-5" />
      </button>
    </div>
  )
}
