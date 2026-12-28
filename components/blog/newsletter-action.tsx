"use client"

import { useState } from "react"
import { CheckCircle2, Loader2 } from "lucide-react"
import { ErrorPanel } from "@/components/site/error-panel"
import { newsletterOfflineProblem, newsletterProblem, ProblemError, readProblem, type Problem } from "@/lib/errors"

const copy = {
  unsubscribe: { title: "Jiondoe kwenye jarida", body: "Bonyeza kitufe ili kuacha kupokea makala za kindyTech.", button: "Jiondoe", done: "Umeondolewa. Hutapokea barua pepe zaidi kutoka kwetu." },
} as const

// A button, not an automatic action, so email scanners that open every link
// can't confirm or unsubscribe anyone by accident.
export function NewsletterAction({ action, token }: { action: "unsubscribe"; token: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle")
  const [problem, setProblem] = useState<Problem | null>(null)
  const c = copy[action]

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
      <div role="status" className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-moss" />
        <p className="text-foreground">{c.done}</p>
      </div>
    )
  }
  return (
    <div>
      <h1 className="font-serif text-4xl text-foreground sm:text-5xl">{c.title}</h1>
      <p className="mt-4 text-muted-foreground">{c.body}</p>
      <button onClick={run} disabled={state === "busy"} className="magnet mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-moss px-8 py-3 font-semibold text-moss-foreground hover:opacity-90 disabled:opacity-60">
        {state === "busy" && <Loader2 className="h-4 w-4 animate-spin" />}
        {c.button}
      </button>
      {problem && <div className="mt-6"><ErrorPanel problem={problem} onRetry={run} retryLabel="Jaribu tena" lang="sw" /></div>}
    </div>
  )
}
