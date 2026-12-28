"use client"

import Link from "next/link"
import { RotateCcw } from "lucide-react"
import type { ErrorKind, Problem } from "@/lib/errors"

const INK = "#0A0B10"
const LIME = "#C6F432"
const INDIGO = "#6B7BFF"
const PAPER = "#F2F3FA"

const line = { stroke: INK, strokeWidth: 9, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const

// One small drawing per kind of problem, in the same hand as the service scenes.
const drawings: Record<ErrorKind, React.ReactNode> = {
  // A chain that has come apart.
  link: (
    <>
      <rect x="14" y="76" width="82" height="48" rx="24" {...line} fill={INDIGO} transform="rotate(-14 55 100)" />
      <rect x="106" y="68" width="82" height="48" rx="24" {...line} fill={LIME} transform="rotate(16 147 92)" />
      <path d="M94 42l4 18M116 36l-4 20M74 50l10 14" {...line} strokeWidth={7} />
    </>
  ),
  // A padlock across a video.
  locked: (
    <>
      <rect x="18" y="40" width="164" height="112" rx="18" {...line} fill={INDIGO} />
      <path d="M78 98V80a22 22 0 0 1 44 0v18" {...line} />
      <rect x="66" y="96" width="68" height="52" rx="12" {...line} fill={LIME} />
      <path d="M100 116v12" {...line} />
    </>
  ),
  // A film strip that runs off the edge of its reel.
  long: (
    <>
      <path d="M62 142h150" {...line} strokeWidth={40} />
      <path d="M62 142h150" stroke={PAPER} strokeWidth={24} strokeDasharray="22 10" />
      <circle cx="66" cy="96" r="50" {...line} fill={LIME} />
      <circle cx="66" cy="96" r="8" fill={INK} />
      <circle cx="66" cy="70" r="9" fill={INK} /><circle cx="89" cy="109" r="9" fill={INK} /><circle cx="43" cy="109" r="9" fill={INK} />
    </>
  ),
  // An hourglass with sand still falling.
  busy: (
    <>
      <path d="M56 34h88v14c0 30-32 36-32 52s32 22 32 52v14H56v-14c0-30 32-36 32-52S56 78 56 48z" {...line} fill={PAPER} />
      <path d="M72 58h56c-6 16-22 22-28 34-6-12-22-18-28-34zM70 158c4-20 20-26 30-34 10 8 26 14 30 34z" fill={INDIGO} />
      <path d="M46 34h108M46 166h108" {...line} />
    </>
  ),
  // A plug pulled from its socket.
  offline: (
    <>
      <path d="M8 100h32" {...line} />
      <path d="M40 74h28a16 16 0 0 1 16 16v20a16 16 0 0 1-16 16H40z" {...line} fill={LIME} />
      <path d="M84 90h16M84 112h16" {...line} />
      <path d="M160 74h-24a10 10 0 0 0-10 10v32a10 10 0 0 0 10 10h24z" {...line} fill={INDIGO} />
      <path d="M160 100h34" {...line} />
      <path d="M106 48l4 14M122 44l-2 14" {...line} strokeWidth={7} />
    </>
  ),
  // A page with a torn corner.
  file: (
    <>
      <path d="M50 26h66l38 38v110H50z" {...line} fill={PAPER} />
      <path d="M116 26v38h38" {...line} fill={LIME} />
      <path d="M82 104l40 40M122 104l-40 40" {...line} stroke={INDIGO} />
    </>
  ),
  // A magnifying glass over a blank page.
  empty: (
    <>
      <path d="M36 34h92v132H36z" {...line} fill={PAPER} />
      <circle cx="116" cy="98" r="36" {...line} fill={LIME} />
      <path d="M142 126l36 38" {...line} strokeWidth={14} />
    </>
  ),
  // A window with a crack through it.
  broken: (
    <>
      <rect x="18" y="38" width="164" height="124" rx="18" {...line} fill={INDIGO} />
      <path d="M18 70h164" {...line} />
      <path d="M112 72l-18 28 24 14-16 46" {...line} stroke={LIME} />
      <circle cx="42" cy="54" r="5" fill={INK} /><circle cx="60" cy="54" r="5" fill={INK} />
    </>
  ),
}

interface Props {
  problem: Problem
  onRetry?: () => void
  retryLabel?: string
  /** A whole page rather than a notice inside one. */
  page?: boolean
  lang?: "sw"
  /** The link to the contact form. Turn it off inside the form itself. */
  help?: boolean
  children?: React.ReactNode
}

/** How every problem on the site is shown: what happened, why, and what to do next. */
export function ErrorPanel({ problem, onRetry, retryLabel = "Try again", page, lang, help = true, children }: Props) {
  const Title = page ? "h1" : "p"
  const retry = onRetry && problem.retry
  return (
    <div
      role="alert"
      lang={lang}
      className={`error-panel relative overflow-hidden text-left ${page ? "rounded-[2rem] p-6 sm:rounded-[2.5rem] sm:p-12" : "rounded-[1.75rem] p-5 sm:p-7"}`}
    >
      <div className={`flex flex-col gap-5 ${page ? "sm:flex-row-reverse sm:items-center sm:justify-between sm:gap-12" : "sm:flex-row sm:gap-7"}`}>
        <svg viewBox="0 0 200 200" aria-hidden className={`shrink-0 ${page ? "h-28 w-28 sm:h-60 sm:w-60" : "-my-2 h-24 w-24 sm:h-32 sm:w-32"}`}>
          {drawings[problem.kind]}
        </svg>
        <div className="min-w-0 flex-1">
          <Title className={`font-serif leading-[1.05] tracking-[-0.015em] ${page ? "text-[2.75rem] sm:text-6xl" : "text-[1.75rem] sm:text-[2.1rem]"}`}>{problem.title}</Title>
          <p className={`mt-3 max-w-xl leading-relaxed ${page ? "text-lg" : "text-base"}`}>{problem.detail}</p>
          {!!problem.tips?.length && (
            <ul className="mt-4 max-w-xl space-y-2 border-t border-[#0A0B10]/25 pt-4">
              {problem.tips.map((tip) => (
                <li key={tip} className="flex gap-3 leading-relaxed">
                  <span aria-hidden className="mt-[0.6em] h-2 w-2 shrink-0 rounded-full bg-[#0A0B10]" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            {retry && (
              <button type="button" onClick={onRetry} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#0A0B10] px-6 font-semibold text-white transition-opacity hover:opacity-85">
                <RotateCcw aria-hidden className="h-4 w-4" /> {retryLabel}
              </button>
            )}
            {children}
            {help && (
              <p className="text-sm">
                {lang === "sw" ? "Bado kuna tatizo? " : "Still stuck? "}
                <Link href={`/contact?brief=${encodeURIComponent(`I saw error ${problem.code} on your website.`)}#start`} className="inline-flex min-h-11 items-center font-semibold underline decoration-2 underline-offset-4">
                  {lang === "sw" ? "Tuandikie" : "Tell us"}
                </Link>
                {lang === "sw" ? " na utaje " : " and mention "}
                <span className="whitespace-nowrap font-semibold">{problem.code}</span>.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
