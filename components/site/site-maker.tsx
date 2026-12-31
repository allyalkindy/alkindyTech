"use client"

import { useDeferredValue, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

// Type a business name and see a website for it, on a laptop and a phone.
// Everything is drawn here with CSS (.mk-* in globals.css); nothing is sent anywhere.

type Kind = { label: string; line: string; button: string; menu: string[]; say: string; art: React.ReactNode }

const kinds: Record<string, Kind> = {
  restaurant: {
    label: "Restaurant",
    line: "Good food, cooked fresh and served with care.",
    button: "Book a table",
    menu: ["Menu", "Our story", "Find us"],
    say: "a restaurant",
    art: (
      <>
        <circle cx="200" cy="168" r="112" fill="var(--soft)" />
        <path d="M92 168h216a108 100 0 0 1-216 0z" fill="var(--pop)" />
        <path d="M120 168c10-46 40-60 66-44 14-34 62-30 66 4 26-8 42 12 40 40z" fill="var(--ink)" />
        <circle cx="168" cy="146" r="13" fill="var(--pop)" /><circle cx="236" cy="142" r="13" fill="var(--soft)" />
        <path d="M168 74c-14-16 14-22 0-40M202 66c-14-16 14-22 0-40M236 74c-14-16 14-22 0-40" stroke="var(--ink)" strokeWidth="8" strokeLinecap="round" fill="none" />
      </>
    ),
  },
  shop: {
    label: "Shop",
    line: "Things worth having, close to home or at your door.",
    button: "Shop now",
    menu: ["New in", "Shop", "Delivery"],
    say: "a shop",
    art: (
      <>
        <rect x="70" y="30" width="260" height="250" rx="24" fill="var(--soft)" />
        <path d="M122 112h156l18 148a14 14 0 0 1-14 16H118a14 14 0 0 1-14-16z" fill="var(--pop)" />
        <path d="M160 142v-44a40 40 0 0 1 80 0v44" stroke="var(--ink)" strokeWidth="13" strokeLinecap="round" fill="none" />
        <path d="M112 200h176l7 60a14 14 0 0 1-13 16H118a14 14 0 0 1-13-16z" fill="var(--ink)" />
      </>
    ),
  },
  clinic: {
    label: "Clinic",
    line: "Care that listens first, for you and your family.",
    button: "Book a visit",
    menu: ["Services", "Our team", "Hours"],
    say: "a clinic",
    art: (
      <>
        <circle cx="200" cy="155" r="125" fill="var(--soft)" />
        <path d="M200 262C70 180 96 78 164 82c20 1 32 14 36 26 4-12 16-25 36-26 68-4 94 98-36 180z" fill="var(--pop)" />
        <path d="M182 122h36v30h30v36h-30v30h-36v-30h-30v-36h30z" fill="var(--ink)" />
      </>
    ),
  },
  school: {
    label: "School",
    line: "Small classes, good teachers and room to grow.",
    button: "Visit the school",
    menu: ["Classes", "Admissions", "Calendar"],
    say: "a school",
    art: (
      <>
        <path d="M60 280V150L200 46l140 104v130z" fill="var(--soft)" />
        <path d="M40 158 200 40l160 118" stroke="var(--ink)" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="200" cy="142" r="28" fill="var(--pop)" />
        <path d="M200 126v16l12 8" stroke="var(--ink)" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M168 280v-60a32 32 0 0 1 64 0v60z" fill="var(--ink)" />
        <rect x="92" y="196" width="44" height="50" rx="8" fill="var(--pop)" /><rect x="264" y="196" width="44" height="50" rx="8" fill="var(--pop)" />
      </>
    ),
  },
  travel: {
    label: "Safari or hotel",
    line: "Wake up somewhere you will talk about for years.",
    button: "Plan your trip",
    menu: ["Places", "Stay", "Prices"],
    say: "a travel business",
    art: (
      <>
        <rect x="50" y="30" width="300" height="250" rx="24" fill="var(--soft)" />
        <circle cx="262" cy="106" r="38" fill="var(--pop)" />
        <path d="M50 214l78-88 24 20 28-18 170 100v28a24 24 0 0 1-24 24H74a24 24 0 0 1-24-24z" fill="var(--ink)" />
        <path d="M50 236q80-26 160 0t140-6v26a24 24 0 0 1-24 24H74a24 24 0 0 1-24-24z" fill="var(--pop)" />
        <path d="M262 246v-54M214 188c14-30 82-30 96 0z" stroke="var(--ink)" strokeWidth="8" strokeLinejoin="round" fill="var(--ink)" />
      </>
    ),
  },
  other: {
    label: "Something else",
    line: "Honest work, done well, by people you can call.",
    button: "Talk to us",
    menu: ["What we do", "Our work", "Contact"],
    say: "my business",
    art: (
      <>
        <rect x="60" y="36" width="280" height="240" rx="120" fill="var(--soft)" />
        <circle cx="146" cy="130" r="40" fill="var(--pop)" /><path d="M76 262c4-62 34-86 70-86s66 24 70 86z" fill="var(--pop)" />
        <circle cx="252" cy="118" r="46" fill="var(--ink)" /><path d="M170 272c4-74 40-100 82-100s72 26 78 82c-20 14-46 18-72 18z" fill="var(--ink)" />
      </>
    ),
  },
}

const looks = [
  { id: "warm", label: "Warm", dots: ["#FBF1E2", "#D9512C", "#3A1D12"] },
  { id: "bold", label: "Bold", dots: ["#2D3FE0", "#FFD23F", "#0A0B10"] },
  { id: "calm", label: "Calm", dots: ["#E6EFE8", "#4E9A72", "#12352A"] },
  { id: "night", label: "Night", dots: ["#121318", "#FFB35C", "#F4EDE2"] },
] as const

const FALLBACK = "Your business"

function Page({ name, kind, look, phone }: { name: string; kind: Kind; look: string; phone?: boolean }) {
  // Long names and long words get smaller letters, so they always fit.
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length))
  const room = phone ? 1 : look === "calm" ? 1.5 : 0.92
  const size = Math.min(phone ? 15 : look === "bold" ? 13 : 10, (phone ? 128 : 76 * room) / longest, (phone ? 270 : 210 * room) / name.length + 3)
  return (
    <div className={`mk mk-${look} ${phone ? "mk-phone" : ""}`} style={{ "--fs": `${size.toFixed(2)}cqw` } as React.CSSProperties}>
      <div className="mk-bar">
        <b>{name}</b>
        {phone ? <i className="mk-burger" /> : kind.menu.map((m) => <span key={m}>{m}</span>)}
      </div>
      <div className="mk-body">
        <div className="mk-words">
          <p className="mk-name">{name}</p>
          <p className="mk-line">{kind.line}</p>
          <span className="mk-button">{kind.button}</span>
        </div>
        <svg viewBox="40 20 320 262" className="mk-art">{kind.art}</svg>
      </div>
    </div>
  )
}

export function SiteMaker() {
  const [typed, setTyped] = useState("")
  const [kind, setKind] = useState("restaurant")
  const [look, setLook] = useState<(typeof looks)[number]["id"]>("warm")
  const field = useRef<HTMLInputElement>(null)
  // On a slow connection people start typing before the page is ready; keep it.
  useEffect(() => {
    if (field.current?.value) setTyped(field.current.value)
  }, [])
  const given = useDeferredValue(typed).replace(/\s+/g, " ").trim()
  const name = given || FALLBACK
  const k = kinds[kind]
  const style = looks.find((l) => l.id === look)!.label.toLowerCase()
  const brief = `I'd like a website for ${given ? `${given}, ` : ""}${k.say}. I liked the ${style} style.`

  return (
    <div className="paper grid overflow-hidden rounded-[2rem] bg-background text-foreground sm:rounded-[2.5rem] lg:grid-cols-[1fr_1.75fr]">
      <div className="flex flex-col p-5 pt-8 sm:p-10 lg:p-11">
        <h3 className="font-serif text-[2.1rem] leading-[1.05] tracking-[-0.01em] sm:text-5xl">See your website before you ask for it</h3>
        <label htmlFor="maker-name" className="mt-7 block font-semibold">Name of your business</label>
        <input
          ref={field}
          id="maker-name"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          maxLength={28}
          autoComplete="organization"
          placeholder={FALLBACK}
          className="mt-2 h-14 w-full rounded-full border-2 border-foreground bg-white px-6 text-lg placeholder:text-muted-foreground"
        />
        <label htmlFor="maker-kind" className="mt-5 block font-semibold">What it is</label>
        <span className="relative mt-2 block">
          <select id="maker-kind" value={kind} onChange={(e) => setKind(e.target.value)} className="h-14 w-full appearance-none rounded-full border-2 border-foreground/25 bg-white px-6 text-lg hover:border-foreground">
            {Object.entries(kinds).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
          </select>
          <svg viewBox="0 0 20 20" aria-hidden className="pointer-events-none absolute right-6 top-1/2 h-5 w-5 -translate-y-1/2"><path d="M4 7l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
        </span>
        <fieldset className="mt-5">
          <legend className="font-semibold">Style</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {looks.map((l) => (
              <label key={l.id} className="flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-full border-2 border-foreground/25 px-5 font-semibold transition-colors hover:border-foreground has-[:checked]:border-foreground has-[:checked]:bg-foreground has-[:checked]:text-background has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-ring">
                <input type="radio" name="maker-look" value={l.id} checked={look === l.id} onChange={() => setLook(l.id)} className="sr-only" />
                {l.label}
                <span aria-hidden className="flex -space-x-1.5">
                  {l.dots.map((d) => <span key={d} style={{ background: d }} className="h-5 w-5 rounded-full border border-black/20" />)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-8 hidden lg:mt-auto lg:block lg:pt-8"><Ask brief={brief} /></div>
      </div>

      <div className={`mk-stage mk-stage-${look} relative min-h-[23rem] overflow-hidden sm:min-h-[34rem]`} role="img" aria-label={`A ${style} website for ${name}, on a laptop and a phone`}>
        <div className="mk-laptop"><Page name={name} kind={k} look={look} /></div>
        <div className="mk-handset"><Page name={name} kind={k} look={look} phone /></div>
      </div>
      <div className="p-5 pb-8 sm:p-10 lg:hidden"><Ask brief={brief} /></div>
    </div>
  )
}

function Ask({ brief }: { brief: string }) {
  return (
    <>
      <Link href={`/contact?${new URLSearchParams({ service: "website", brief })}#start`} className="magnet inline-flex min-h-14 items-center gap-2.5 rounded-full bg-moss px-8 text-lg font-semibold text-moss-foreground">
        Build it with us <ArrowRight aria-hidden className="h-5 w-5" />
      </Link>
      <p className="mt-3 max-w-sm leading-relaxed text-muted-foreground">Only a taste. Yours is designed from scratch, never from a template.</p>
    </>
  )
}
