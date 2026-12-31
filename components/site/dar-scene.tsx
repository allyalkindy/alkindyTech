"use client"

import { useEffect, useState } from "react"

// The Dar es Salaam waterfront, drawn in code and lit by the real time there:
// the sun and moon cross the sky, windows come on after dark.

type Phase = "night" | "dawn" | "day" | "dusk"
type Now = { hour: number; minute: number; ahead: number }

const SUNRISE = 6.2
const SUNSET = 18.5
const phaseAt = (h: number): Phase => (h < 5.3 || h >= 19.2 ? "night" : h < 7.2 ? "dawn" : h < 17.2 ? "day" : "dusk")

function readNow(): Now {
  const now = new Date()
  // East Africa Time is UTC+3 all year.
  const local = new Date(now.getTime() + 3 * 3_600_000)
  return { hour: local.getUTCHours(), minute: local.getUTCMinutes(), ahead: 3 + now.getTimezoneOffset() / 60 }
}

function difference(ahead: number) {
  if (ahead === 0) return "The same time as where you are."
  const n = Math.abs(ahead)
  const whole = Math.floor(n)
  const half = n % 1 ? (whole ? " and a half" : "Half an") : ""
  const hours = whole ? `${whole}${half} ${n === 1 ? "hour" : "hours"}` : `${half} hour`
  return `${hours} ${ahead > 0 ? "ahead of" : "behind"} you.`
}

// x, width, height above the shoreline, window columns.
const towers: [number, number, number, number][] = [
  [96, 74, 118, 3], [182, 56, 176, 2], [250, 92, 96, 4], [512, 62, 208, 3], [586, 84, 142, 3], [842, 66, 188, 3],
  [920, 96, 128, 4], [1028, 58, 226, 2], [1098, 88, 154, 4], [1198, 70, 104, 3],
]
const SHORE = 470

function Tower({ x, w, h, cols, i }: { x: number; w: number; h: number; cols: number; i: number }) {
  const rows = Math.floor((h - 22) / 22)
  const step = (w - 16) / cols
  return (
    <g>
      <rect x={x} y={SHORE - h} width={w} height={h} rx="4" className={i % 2 ? "dar-b2" : "dar-b1"} />
      {Array.from({ length: rows * cols }, (_, n) => (
        <rect
          key={n}
          x={x + 8 + (n % cols) * step + 2}
          y={SHORE - h + 14 + Math.floor(n / cols) * 22}
          width={step - 5}
          height="11"
          rx="1.5"
          className={(n * 7 + i * 5) % 11 < 6 ? "dar-window dar-lit" : "dar-window"}
        />
      ))}
    </g>
  )
}

function Palm({ x, y, s, flip }: { x: number; y: number; s: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M0 0C4-50 2-96 20-142l9 3C15-94 17-48 14 0Z" className="dar-front" />
      <g className="dar-front dar-sway">
        <path d="M24-142C2-172-34-168-52-138c24-14 50-14 76-4Z" />
        <path d="M24-142C12-184-20-200-46-190c30 6 50 22 70 48Z" />
        <path d="M24-142C28-186 62-206 92-192c-32 2-52 20-68 50Z" />
        <path d="M24-142c22-28 60-24 76 8-24-16-48-18-76-8Z" />
        <path d="M24-142C8-134-10-112-12-88c10-22 22-38 36-54Z" />
        <path d="M24-142c16 6 34 30 36 54-10-22-22-38-36-54Z" />
      </g>
    </g>
  )
}

function Drawing({ phase, hour }: { phase: Phase; hour: number }) {
  const up = hour >= SUNRISE - 0.4 && hour <= SUNSET + 0.4
  const t = up ? (hour - SUNRISE) / (SUNSET - SUNRISE) : ((hour - SUNSET + 24) % 24) / (24 - SUNSET + SUNRISE)
  // Kept to the middle of the drawing, so a narrow screen never crops it away.
  const x = 540 + 330 * t
  const y = 452 - 296 * Math.sin(Math.PI * Math.min(1, Math.max(0, t)))
  return (
    <svg viewBox="0 -160 1400 780" preserveAspectRatio="xMidYMax slice" aria-hidden className="absolute inset-0 h-full w-full overflow-visible">
      <g className="dar-stars" fill="#fff">
        {Array.from({ length: 46 }, (_, i) => (
          <circle key={i} cx={(i * 317) % 1400} cy={((i * 131) % 470) - 150} r={i % 5 ? 1.4 : 2.4} opacity={0.45 + (i % 4) * 0.15} />
        ))}
      </g>
      {up ? (
        <g>
          <circle cx={x} cy={y} r="92" className="dar-sun" opacity="0.22" />
          <circle cx={x} cy={y} r="54" className="dar-sun" />
        </g>
      ) : (
        <g>
          <circle cx={x} cy={y} r="40" fill="#F2F3FA" />
          <circle cx={x - 12} cy={y - 10} r="7" fill="#C9CDE6" />
          <circle cx={x + 13} cy={y + 9} r="10" fill="#C9CDE6" />
        </g>
      )}
      <g className="dar-cloud">
        <path transform="translate(-170 40)" d="M1010 212h188a27 27 0 0 0-8-53 50 50 0 0 0-93-14 38 38 0 0 0-58 27 21 21 0 0 0-29 40Z" />
        <path d="M1180 60h138a21 21 0 0 0-6-41 38 38 0 0 0-71-10 28 28 0 0 0-43 20 16 16 0 0 0-18 31Z" />
      </g>

      <path d={`M0 ${SHORE}v-58q120-40 260-14t290-20 330 18 260-24 260 30v68Z`} className="dar-far" />
      {towers.map(([tx, w, h, cols], i) => <Tower key={tx} x={tx} w={w} h={h} cols={cols} i={i} />)}

      {/* A clock tower that tells the real time, over a red-tiled hall. */}
      <g>
        <path d={`M690 ${SHORE}v-84h136v84Z`} className="dar-wall" />
        <path d={`M680 ${SHORE - 82}l24-42h110l24 42Z`} className="dar-roof" />
        <path d={`M682 ${SHORE}v-206h62v206Z`} className="dar-wall" />
        <path d={`M674 ${SHORE - 204}h78l-14-26h-50Z`} className="dar-roof" />
        <g transform={`translate(713 ${SHORE - 168})`}>
          <circle r="23" className="dar-window dar-lit" />
          <circle r="23" className="dar-line" strokeWidth="3.5" />
          <path d="M0 2V-11" className="dar-line" strokeWidth="4" strokeLinecap="round" transform={`rotate(${(hour % 12) * 30})`} />
          <path d="M0 2V-17" className="dar-line" strokeWidth="3" strokeLinecap="round" transform={`rotate(${(hour % 1) * 360})`} />
        </g>
        {[700, 760, 782, 804].map((wx) => <path key={wx} d={`M${wx} ${SHORE - 18}v-32a7 7 0 0 1 14 0v32Z`} className="dar-window dar-lit" />)}
      </g>
      {/* Low houses and trees along the front. */}
      <g className="dar-trees">
        {[30, 330, 372, 410, 458, 492, 1180, 1276, 1322, 1370].map((tx, i) => <ellipse key={tx} cx={tx} cy={SHORE - 12} rx={30 + (i % 3) * 7} ry={24 + (i % 2) * 9} />)}
        <rect y={SHORE - 9} width="1400" height="12" />
      </g>

      <rect y={SHORE} width="1400" height="160" className="dar-sea" />
      <g className="dar-shine" strokeLinecap="round" strokeWidth="5">
        <path d={`M${x - 64} 494h128M${x - 40} 516h96M${x - 70} 540h82M${x - 24} 564h88`} className="dar-glint" />
        <path d="M120 508h60M330 552h86M1060 520h70M1240 560h54M860 586h64" opacity="0.5" />
      </g>

      {/* A dhow going by. */}
      <g className="dar-dhow">
        <path d="M612 538c30 8 104 8 146-6l10 6c-14 26-34 34-62 34h-54c-24 0-36-14-40-34Z" className="dar-front" />
        <path d="M690 534V408" className="dar-line" strokeWidth="5" />
        <path d="M632 524c34-22 74-74 98-134 14 44 14 96-4 138-30-8-62-8-94-4Z" className="dar-sail" />
      </g>
      <Palm x={1212} y={628} s={1.25} />
      <Palm x={1290} y={640} s={0.95} flip />
      <Palm x={150} y={640} s={1.05} flip />
    </svg>
  )
}

function useDar(at?: Phase) {
  const [now, setNow] = useState<Now | null>(null)
  useEffect(() => {
    const tick = () => setNow(readNow())
    tick()
    const timer = setInterval(tick, 10_000)
    return () => clearInterval(timer)
  }, [])
  const hour = at ? { night: 22, dawn: 6.4, day: 11, dusk: 17.9 }[at] : now ? now.hour + now.minute / 60 : 17.9
  return { now, hour, phase: at ?? phaseAt(hour) }
}

const two = (n: number) => String(n).padStart(2, "0")

function Clock({ now, label, size }: { now: Now | null; label: string; size: string }) {
  return (
    <>
      <p className="text-base font-semibold sm:text-lg">{label}</p>
      {/* Space is kept for the time, so nothing moves when it appears. */}
      <p className={`mt-1 min-h-[1em] font-serif leading-[0.95] tracking-[-0.04em] tabular-nums ${size}`}>
        {now && <time>{two(now.hour)}:{two(now.minute)}</time>}
      </p>
      <p className="mt-2 min-h-[1.5em] text-base sm:text-lg">{now && difference(now.ahead)}</p>
    </>
  )
}

export function DarScene({ className = "", label = "Right now in Dar es Salaam", at }: { className?: string; label?: string; at?: Phase }) {
  const { now, hour, phase } = useDar(at)
  return (
    <div data-phase={phase} className={`dar relative isolate overflow-hidden ${className}`}>
      <Drawing phase={phase} hour={hour} />
      <div className="dar-ink relative p-6 sm:p-10">
        <Clock now={now} label={label} size="text-[clamp(4rem,9vw,8.5rem)]" />
      </div>
    </div>
  )
}

/** A whole screen of waterfront, with something to do up in the sky. */
export function DarStage({ children }: { children: React.ReactNode }) {
  const { hour, phase } = useDar()
  return (
    <div data-phase={phase} className="dar dar-sky dar-stage relative isolate flex min-h-svh flex-col overflow-hidden">
      {children}
      <div className="relative -z-10 mt-auto h-[17rem] shrink-0 sm:h-[24rem] lg:absolute lg:inset-x-0 lg:bottom-0 lg:h-[62svh]">
        <Drawing phase={phase} hour={hour} />
      </div>
    </div>
  )
}

/** The end of every page: links in the sky, the city under them, the quay below. */
export function DarFooter({ links, quay, at }: { links: React.ReactNode; quay: React.ReactNode; at?: Phase }) {
  const { now, hour, phase } = useDar(at)
  return (
    <div data-phase={phase} className="dar !bg-none">
      <div className="dar-sky relative isolate overflow-hidden rounded-t-[2rem] sm:rounded-t-[3.25rem]">
        <div className="container relative z-10 mx-auto grid max-w-[84rem] gap-10 px-4 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1fr_1.35fr] lg:gap-16 lg:pt-20">
          <div>
            <Clock now={now} label="Right now in Dar es Salaam" size="text-[clamp(5rem,11vw,10rem)]" />
          </div>
          {links}
        </div>
        <div className="relative -z-10 h-[20rem] sm:h-[27rem] lg:mt-14 lg:h-[clamp(28rem,38vw,60rem)]">
          <Drawing phase={phase} hour={hour} />
        </div>
      </div>
      <div className="dar-quay relative">{quay}</div>
    </div>
  )
}
