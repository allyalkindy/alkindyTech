"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"
import { ErrorPanel } from "@/components/site/error-panel"
import { LetterSheet, letterButton, letterText, letterTitle } from "./letter"
import { newsletterOfflineProblem, newsletterProblem, ProblemError, readProblem, type Problem } from "@/lib/errors"

const copy = {
  unsubscribe: { title: "Unataka kujiondoa?", body: "Ukijiondoa, hatutakutumia makala tena kwa barua pepe.", button: "Ndiyo, niondoe", done: "Umeondolewa", doneBody: "Hatutakutumia barua pepe tena. Ukibadili mawazo, unaweza kujiunga tena kwenye blogu." },
} as const

// A button, not an automatic action, so email scanners that open every link
// can't confirm or unsubscribe anyone by accident.
export function NewsletterAction({ action, token }: { action: "unsubscribe"; token: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle")
  const [problem, setProblem] = useState<Problem | null>(null)
  const c = copy[action]
  const doneRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (state === "done") doneRef.current?.focus()
  }, [state])

  async function run() {
    setState("busy")
    setProblem(null)
    try {
      const res = await fetch(`/api/newsletter/${action}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new ProblemError(readProblem(body, newsletterProblem))
      setState("done")
    } catch (e) {
      setProblem(e instanceof ProblemError ? e.problem : newsletterOfflineProblem)
      setState("idle")
    }
  }

  if (state === "done") {
    return (
      <LetterSheet art="returned">
        <h1 ref={doneRef} tabIndex={-1} className={`${letterTitle} !outline-none`}>{c.done}</h1>
        <p className={letterText}>{c.doneBody}</p>
        <Link href="/blog" className={letterButton}>Rudi kwenye blogu</Link>
      </LetterSheet>
    )
  }
  return (
    <LetterSheet art="arrived">
      <h1 className={letterTitle}>{c.title}</h1>
      <p className={letterText}>{c.body}</p>
      <button onClick={run} disabled={state === "busy"} className={letterButton}>
        {state === "busy" && <Loader2 aria-hidden className="h-5 w-5 animate-spin" />}
        {c.button}
      </button>
      {problem && <div className="mt-6"><ErrorPanel problem={problem} onRetry={run} retryLabel="Jaribu tena" lang="sw" /></div>}
    </LetterSheet>
  )
}
