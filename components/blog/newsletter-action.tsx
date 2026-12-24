"use client"

import { useState } from "react"
import { CheckCircle2, Loader2 } from "lucide-react"

const copy = {
  confirm: { title: "Thibitisha usajili wako", body: "Bonyeza kitufe kukamilisha usajili wa jarida la kindyTech.", button: "Thibitisha", done: "Umethibitishwa. Makala yetu ijayo itakufikia kwa barua pepe." },
  unsubscribe: { title: "Jiondoe kwenye jarida", body: "Bonyeza kitufe ili kuacha kupokea makala za kindyTech.", button: "Jiondoe", done: "Umeondolewa. Hutapokea barua pepe zaidi kutoka kwetu." },
} as const

// A button, not an automatic action, so email scanners that open every link
// can't confirm or unsubscribe anyone by accident.
export function NewsletterAction({ action, token }: { action: "confirm" | "unsubscribe"; token: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle")
  const [error, setError] = useState("")
  const c = copy[action]

  async function run() {
    setState("busy")
    setError("")
    try {
      const res = await fetch(`/api/newsletter/${action}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.error || "Kuna tatizo. Tafadhali jaribu tena.")
      setState("done")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kuna tatizo.")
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
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
    </div>
  )
}
