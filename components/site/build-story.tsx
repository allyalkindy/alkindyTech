"use client"

// The four steps, shown rather than told: loose notes line up into a layout,
// the layout becomes a website, and the website goes live. One drawing, moved
// between its four states with CSS (see .story in globals.css).

import { useEffect, useRef, useState } from "react"

const steps = [
  { title: "Discover", text: "We agree on goals, audience and what success looks like." },
  { title: "Design", text: "A look made for your brand. No templates." },
  { title: "Build", text: "Regular check-ins, so you see progress as it happens." },
  { title: "Launch", text: "We put it live and stay to keep it running." },
]

const INK = "#0A0B10"
const LIME = "#C6F432"
const INDIGO = "#6B7BFF"
const PEACH = "#FFC9B8"
const MIST = "#D9DCEE"
const text = { fontFamily: "var(--font-inter), sans-serif", fontWeight: 600 }
const serif = { fontFamily: "var(--font-fraunces), serif" }

// Where each piece ends up, how it lies as a loose note, and what the note says.
const pieces = [
  { x: 84, y: 128, w: 218, h: 62, note: "Who is it for?", colour: LIME, final: "transparent", from: "translate(-34px, -62px) rotate(-7deg)" },
  { x: 84, y: 206, w: 218, h: 40, note: "What must it do?", colour: "#fff", final: "transparent", from: "translate(40px, -6px) rotate(4deg)" },
  { x: 84, y: 264, w: 150, h: 48, note: "The goal", colour: PEACH, final: INDIGO, from: "translate(-26px, 26px) rotate(-5deg)" },
  { x: 336, y: 116, w: 222, h: 196, note: "Success looks like…", colour: INK, final: INDIGO, from: "translate(34px, -52px) rotate(6deg)", light: true },
  { x: 84, y: 336, w: 148, h: 70, note: "Your brand", colour: "#fff", final: MIST, from: "translate(-30px, 42px) rotate(5deg)" },
  { x: 247, y: 336, w: 148, h: 70, note: "Your budget", colour: LIME, final: MIST, from: "translate(-6px, 18px) rotate(-6deg)" },
  { x: 410, y: 336, w: 148, h: 70, note: "Customers", colour: PEACH, final: MIST, from: "translate(28px, 36px) rotate(7deg)" },
]

const code = [
  [0, 70, 34], [18, 44, 92], [18, 96, 40], [36, 60, 70], [36, 120, 0], [18, 34, 0], [0, 52, 0],
]

function Drawing({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 640 500" data-step={step} role="img" aria-label={`Step ${step + 1} of 4: ${steps[step].title}`} className="story block h-full w-full">
      <g className="story-browser">
        <rect x="44" y="40" width="552" height="400" rx="24" fill="#F2F3FA" stroke={INK} strokeWidth="4" />
        <path d="M46 64a22 22 0 0 1 22-22h504a22 22 0 0 1 22 22v24H46z" fill={INK} />
        {[72, 92, 112].map((x, i) => (
          <circle key={x} cx={x} cy="65" r="6" fill={i ? "#444960" : LIME} />
        ))}
        <rect x="190" y="52" width="260" height="26" rx="13" fill="#2A2D45" />
        <text className="story-live" x="320" y="70" fontSize="14" textAnchor="middle" fill="#fff" style={text}>yourbusiness.co.tz</text>
      </g>

      {pieces.map((p, i) => (
        <g key={p.note} className="story-piece" style={{ "--from": p.from, "--note": p.colour, "--final": p.final, transitionDelay: `${i * 45}ms` } as React.CSSProperties}>
          <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="14" />
          <text x={p.x + 18} y={p.y + (p.h > 100 ? 44 : p.h / 2 + 6)} fontSize="18" fill={p.light ? "#fff" : INK} style={text}>{p.note}</text>
          {p.light && <text x={p.x + 18} y={p.y + 128} fontSize="31" fontStyle="italic" fill={LIME} style={serif}>a busy week.</text>}
        </g>
      ))}

      <g className="story-site">
        <text x="84" y="178" fontSize="56" fill={INK} style={serif}>Karibu.</text>
        <rect x="84" y="210" width="206" height="11" rx="5.5" fill={MIST} />
        <rect x="84" y="231" width="150" height="11" rx="5.5" fill={MIST} />
        <text x="159" y="294" fontSize="17" textAnchor="middle" fill="#fff" style={text}>Book now</text>
        <circle cx="500" cy="172" r="26" fill={LIME} />
        <path d="M336 262l66-74 48 48 32-34 76 66v30a14 14 0 0 1-14 14H350a14 14 0 0 1-14-14z" fill={INK} />
        {[104, 267, 430].map((x) => (
          <g key={x}>
            <circle cx={x + 12} cy="371" r="14" fill={INK} />
            <rect x={x + 38} y="358" width="66" height="8" rx="4" fill={INK} opacity=".7" />
            <rect x={x + 38} y="376" width="44" height="8" rx="4" fill={INK} opacity=".3" />
          </g>
        ))}
      </g>

      <g className="story-code">
        <rect x="318" y="224" width="300" height="236" rx="20" fill={INK} stroke="#fff" strokeOpacity=".9" strokeWidth="4" />
        {code.map(([indent, a, b], i) => (
          <g key={i} className="story-line" style={{ transitionDelay: `${250 + i * 90}ms` }}>
            <rect x={344 + indent} y={254 + i * 27} width={a} height="10" rx="5" fill={i % 3 === 0 ? LIME : i % 3 === 1 ? INDIGO : PEACH} />
            {b > 0 && <rect x={344 + indent + a + 12} y={254 + i * 27} width={b} height="10" rx="5" fill="#fff" opacity=".55" />}
          </g>
        ))}
      </g>

      <g className="story-launch">
        <rect x="466" y="12" width="150" height="60" rx="30" fill={LIME} stroke={INK} strokeWidth="4" />
        <circle className="scene-pulse" cx="500" cy="42" r="9" fill={INK} />
        <text x="522" y="51" fontSize="27" fill={INK} style={serif}>Live</text>
      </g>
      <g className="story-launch" style={{ transitionDelay: "160ms" }}>
        <rect x="24" y="392" width="276" height="84" rx="24" fill={INK} stroke="#fff" strokeWidth="4" />
        <circle cx="68" cy="434" r="20" fill={LIME} />
        <path d="M59 434l7 7 12-14" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <text x="102" y="429" fontSize="19" fill="#fff" style={text}>New booking</text>
        <text x="102" y="452" fontSize="15" fill="#fff" opacity=".75" style={{ ...text, fontWeight: 500 }}>From your new website</text>
      </g>
    </svg>
  )
}

export function BuildStory() {
  const [step, setStep] = useState(0)
  const list = useRef<HTMLOListElement>(null)

  useEffect(() => {
    // The step crossing the reading line is the one being drawn.
    const wide = window.matchMedia("(min-width: 1024px)")
    let observer: IntersectionObserver
    const watch = () => {
      observer?.disconnect()
      observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) if (e.isIntersecting) setStep(Array.from(list.current!.children).indexOf(e.target))
        },
        { rootMargin: wide.matches ? "-50% 0px -50% 0px" : "-72% 0px -28% 0px" },
      )
      for (const li of Array.from(list.current!.children)) observer.observe(li)
    }
    watch()
    wide.addEventListener("change", watch)
    return () => {
      observer.disconnect()
      wide.removeEventListener("change", watch)
    }
  }, [])

  return (
    <div className="mt-8 lg:mt-0 lg:grid lg:grid-cols-[1fr_1.25fr] lg:gap-16">
      <div className="sticky top-0 z-10 -mx-4 bg-background px-4 pb-4 pt-4 sm:-mx-6 sm:px-6 lg:order-2 lg:top-0 lg:mx-0 lg:flex lg:h-[100svh] lg:items-center lg:bg-transparent lg:p-0 lg:pt-16">
        <div className="mx-auto aspect-[640/500] w-full max-w-[27rem] lg:max-w-none">
          <Drawing step={step} />
        </div>
      </div>
      <ol ref={list} className="lg:py-[12svh]">
        {steps.map((s, i) => (
          <li key={s.title} className={`flex min-h-[42svh] items-start last:min-h-[22svh] gap-6 pt-6 transition-opacity duration-500 lg:min-h-[62svh] lg:last:min-h-[62svh] lg:items-center lg:gap-10 lg:pt-0 ${i === step ? "" : "lg:opacity-55"}`}>
            <span aria-hidden className="w-14 shrink-0 font-serif text-7xl leading-[0.8] text-foreground lg:w-24 lg:text-[10rem]">{i + 1}</span>
            <div>
              <h3 className="font-serif text-4xl text-foreground lg:text-6xl">{s.title}</h3>
              <p className="mt-3 max-w-sm text-lg leading-relaxed text-foreground/85 lg:text-xl">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
