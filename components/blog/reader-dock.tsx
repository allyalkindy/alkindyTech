"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronUp, Headphones, Pause, Type, X } from "lucide-react"

type Entry = { id: string; title: string; kicker: string | null }
type Tone = "light" | "warm" | "night"
type Size = "small" | "normal" | "large"

const sizes: Size[] = ["small", "normal", "large"]
const sizeNames: Record<Size, string> = { small: "Ndogo", normal: "Kawaida", large: "Kubwa" }
const tones: { value: Tone; name: string; className: string }[] = [
  { value: "light", name: "Mchana", className: "bg-[#F2F3FA] text-[#0A0B10]" },
  { value: "warm", name: "Jioni", className: "bg-[#F4E9D6] text-[#0A0B10]" },
  { value: "night", name: "Usiku", className: "bg-[#0E0F16] text-white" },
]
const STORE = "reader"

const swahili = () => speechSynthesis.getVoices().find((v) => /^sw/i.test(v.lang))

/**
 * Follows the reader through an article: where they are, minutes left, the
 * chapters, text size, page colour, and reading aloud where the device has a
 * Swahili voice.
 */
export function ReaderDock({ chapters, minutes }: { chapters: Entry[]; minutes: number }) {
  const [shown, setShown] = useState(false)
  const [open, setOpen] = useState<null | "chapters" | "look">(null)
  const [active, setActive] = useState("")
  const [left, setLeft] = useState(minutes)
  const [tone, setTone] = useState<Tone>("light")
  const [size, setSize] = useState<Size>("normal")
  const [canSpeak, setCanSpeak] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const ring = useRef<SVGCircleElement>(null)
  const progress = useRef(0)
  const dock = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const talk = useRef(0) // Which reading aloud is current; an older one stops itself.

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? "{}")
      if (tones.some((t) => t.value === saved.tone)) setTone(saved.tone)
      if (sizes.includes(saved.size)) setSize(saved.size)
    } catch {} // No storage, no problem: the defaults are fine.
  }, [])

  const look = (next: { tone?: Tone; size?: Size }) => {
    const value = { tone, size, ...next }
    setTone(value.tone)
    setSize(value.size)
    try {
      localStorage.setItem(STORE, JSON.stringify(value))
    } catch {}
  }

  useEffect(() => {
    const reader = document.querySelector<HTMLElement>("[data-reader]")
    if (!reader) return
    // Keep the reader's place when the text grows or shrinks.
    const anchor = Array.from(reader.querySelectorAll<HTMLElement>(".reader-text :is(p, h2, h3, li)")).find((el) => el.getBoundingClientRect().bottom > 80)
    const before = anchor?.getBoundingClientRect().top ?? 0
    const sized = (reader.dataset.size ?? "normal") !== size
    reader.dataset.tone = tone
    reader.dataset.size = size
    if (sized && anchor && window.scrollY > 200) window.scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: "instant" })
  }, [tone, size])

  useEffect(() => {
    const text = document.querySelector<HTMLElement>("[data-reader-text]")
    const html = document.documentElement
    if (!text) return
    const heads = chapters.map((c) => document.getElementById(c.id))
    let frame = 0
    let last = window.scrollY
    const read = () => {
      frame = 0
      const box = text.getBoundingClientRect()
      const vh = window.innerHeight
      const done = Math.min(1, Math.max(0, (vh * 0.6 - box.top) / box.height))
      const inside = box.top < vh * 0.35 && box.bottom > vh * 0.5
      progress.current = done
      if (ring.current) ring.current.style.strokeDashoffset = String(100 - done * 100)
      setShown(inside)
      setLeft(Math.ceil(minutes * (1 - done)))
      setActive(heads.filter((h) => h && h.getBoundingClientRect().top < vh * 0.4).pop()?.id ?? "")
      const y = window.scrollY
      if (!inside || y < last - 4) delete html.dataset.reading
      else if (y > last + 4) html.dataset.reading = ""
      last = y
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    read()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      delete html.dataset.reading
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [chapters, minutes])

  useEffect(() => {
    if (!shown) setOpen(null)
    // The ring is only on the page while the dock is.
    else if (ring.current) ring.current.style.strokeDashoffset = String(100 - progress.current * 100)
  }, [shown])

  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => !dock.current?.contains(e.target as Node) && setOpen(null)
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setOpen(null)
      opener.current?.focus()
    }
    document.addEventListener("pointerdown", close)
    document.addEventListener("keydown", key)
    return () => {
      document.removeEventListener("pointerdown", close)
      document.removeEventListener("keydown", key)
    }
  }, [open])

  const hush = useCallback(() => {
    talk.current++
    speechSynthesis.cancel()
    document.querySelector(".is-spoken")?.classList.remove("is-spoken")
    setSpeaking(false)
  }, [])

  useEffect(() => {
    if (!("speechSynthesis" in window)) return
    const check = () => setCanSpeak(!!swahili())
    check()
    speechSynthesis.addEventListener?.("voiceschanged", check)
    window.addEventListener("pagehide", hush)
    return () => {
      speechSynthesis.removeEventListener?.("voiceschanged", check)
      window.removeEventListener("pagehide", hush)
      hush()
    }
  }, [hush])

  const speak = () => {
    if (speaking) return hush()
    const pick = "h2, h3, p, li, dt, dd"
    const all = Array.from(document.querySelectorAll<HTMLElement>("[data-reader-text] :is(h2, h3, p, li, dt, dd)")).filter(
      (el) => !el.closest("[data-skip], [aria-hidden=true]") && !el.querySelector(pick) && el.innerText.trim(),
    )
    let i = Math.max(0, all.findIndex((el) => el.getBoundingClientRect().top > 60))
    const mine = ++talk.current
    speechSynthesis.cancel()
    setSpeaking(true)
    const next = () => {
      document.querySelector(".is-spoken")?.classList.remove("is-spoken")
      const el = all[i++]
      if (mine !== talk.current) return
      if (!el) return setSpeaking(false)
      el.classList.add("is-spoken")
      const box = el.getBoundingClientRect()
      if (box.top < 60 || box.bottom > window.innerHeight - 140) el.scrollIntoView({ block: "center", behavior: "smooth" })
      const words = new SpeechSynthesisUtterance(el.innerText)
      const voice = swahili()
      if (voice) words.voice = voice
      words.lang = voice?.lang ?? "sw-TZ"
      words.rate = 0.95
      words.onend = () => mine === talk.current && next()
      words.onerror = () => mine === talk.current && hush()
      speechSynthesis.speak(words)
    }
    next()
  }

  const toggle = (panel: "chapters" | "look") => (e: React.MouseEvent<HTMLElement>) => {
    opener.current = e.currentTarget
    setOpen(open === panel ? null : panel)
  }

  if (!shown) return null
  const now = chapters.find((c) => c.id === active)
  const button = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/15 aria-expanded:bg-white/15"

  return (
    <div ref={dock} lang="sw" className="dock-in dark fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-[31rem] font-sans text-white print:hidden sm:bottom-6">
      {open === "chapters" && (
        <nav id="dock-chapters" aria-label="Yaliyomo" className="menu-drop mb-2 max-h-[60dvh] overflow-y-auto overscroll-contain rounded-[1.75rem] bg-[#0A0B10] p-3 shadow-[0_20px_60px_-10px_rgba(0,0,0,0.6)] ring-1 ring-white/15" data-lenis-prevent>
          <ol>
            {chapters.map((c) => (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  onClick={() => setOpen(null)}
                  aria-current={c.id === active ? "true" : undefined}
                  className="block rounded-2xl px-4 py-3 text-lg leading-snug transition-colors hover:bg-white/10 aria-[current]:bg-[#C6F432] aria-[current]:font-semibold aria-[current]:text-[#0A0B10]"
                >
                  {c.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      {open === "look" && (
        <div id="dock-look" role="group" aria-label="Muonekano wa makala" className="menu-drop mb-2 space-y-5 rounded-[1.75rem] bg-[#0A0B10] p-5 shadow-[0_20px_60px_-10px_rgba(0,0,0,0.6)] ring-1 ring-white/15">
          <div className="flex items-center justify-between gap-4">
            <p>Ukubwa wa maandishi: <span className="font-semibold">{sizeNames[size]}</span></p>
            <div className="flex gap-2">
              {([-1, 1] as const).map((d) => {
                const to = sizes[sizes.indexOf(size) + d]
                return (
                  <button key={d} type="button" disabled={!to} onClick={() => to && look({ size: to })} aria-label={d < 0 ? "Punguza maandishi" : "Kuza maandishi"} className="flex h-12 w-14 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 disabled:opacity-35">
                    <span aria-hidden className={`font-serif ${d < 0 ? "text-lg" : "text-3xl"}`}>A</span>
                  </button>
                )
              })}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {tones.map((t) => (
              <button key={t.value} type="button" aria-pressed={tone === t.value} onClick={() => look({ tone: t.value })} className={`h-14 rounded-2xl font-semibold ring-1 ring-white/25 aria-pressed:ring-[3px] aria-pressed:ring-[#C6F432] ${t.className}`}>
                {t.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-1 rounded-full bg-[#0A0B10] p-1.5 shadow-[0_16px_50px_-10px_rgba(0,0,0,0.65)] ring-1 ring-white/15">
        <button type="button" onClick={toggle("chapters")} aria-expanded={open === "chapters"} aria-controls="dock-chapters" className="flex min-w-0 flex-1 items-center gap-3 rounded-full py-0.5 pl-0.5 pr-3 text-left transition-colors hover:bg-white/10">
          <svg aria-hidden viewBox="0 0 36 36" className="h-11 w-11 shrink-0 -rotate-90">
            <circle cx="18" cy="18" r="14" fill="none" stroke="white" strokeOpacity="0.18" strokeWidth="4" />
            <circle ref={ring} cx="18" cy="18" r="14" fill="none" stroke="#C6F432" strokeWidth="4" pathLength={100} strokeDasharray="100" strokeDashoffset="100" />
          </svg>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate font-semibold">{now?.title ?? "Yaliyomo"}</span>
            <span className="block text-sm text-white/75">{left > 0 ? `Dakika ${left} zimebaki` : "Umemaliza"}</span>
          </span>
          <ChevronUp aria-hidden className={`h-5 w-5 shrink-0 transition-transform ${open === "chapters" ? "rotate-180" : ""}`} />
        </button>
        {canSpeak && (
          <button type="button" onClick={speak} aria-label={speaking ? "Acha kusoma" : "Sikiliza makala"} aria-pressed={speaking} className={`${button} aria-pressed:bg-[#C6F432] aria-pressed:text-[#0A0B10]`}>
            {speaking ? <Pause aria-hidden className="h-5 w-5" /> : <Headphones aria-hidden className="h-5 w-5" />}
          </button>
        )}
        <button type="button" onClick={toggle("look")} aria-expanded={open === "look"} aria-controls="dock-look" aria-label="Badili ukubwa wa maandishi na rangi" className={button}>
          {open === "look" ? <X aria-hidden className="h-5 w-5" /> : <Type aria-hidden className="h-5 w-5" />}
        </button>
      </div>
    </div>
  )
}
