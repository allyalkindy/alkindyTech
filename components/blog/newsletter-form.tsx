"use client"

import { useEffect, useRef, useState } from "react"
import { CheckCircle2, Loader2 } from "lucide-react"

type Status = "idle" | "sending" | "sent"

export function NewsletterForm({ id = "newsletter", heading = "Pata makala mpya kila wiki" }: { id?: string; heading?: string }) {
  const [status, setStatus] = useState<Status>("idle")
  const [error, setError] = useState("")
  const openedAt = useRef(0)
  const doneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    openedAt.current = Date.now()
  }, [])
  useEffect(() => {
    if (status === "sent") doneRef.current?.focus()
  }, [status])

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === "sending") return
    const form = new FormData(e.currentTarget)
    const email = String(form.get("email") ?? "").trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError("Weka barua pepe sahihi.")
      return
    }
    setError("")
    setStatus("sending")
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company: form.get("company"), elapsed: Date.now() - openedAt.current }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(body.error || "Kuna tatizo. Tafadhali jaribu tena.")
        setStatus("idle")
        return
      }
      setStatus("sent")
    } catch {
      setError("Hatukuweza kuwasiliana na seva. Angalia mtandao wako na ujaribu tena.")
      setStatus("idle")
    }
  }

  return (
    <section id={id} lang="sw" aria-labelledby={`${id}-title`} className="glass glass-deep rounded-[2.5rem] p-6 sm:p-10">
      <h2 id={`${id}-title`} className="font-serif text-3xl text-foreground sm:text-4xl">
        {heading}
      </h2>
      {status === "sent" ? (
        <div ref={doneRef} tabIndex={-1} role="status" className="mt-6 flex items-start gap-3 outline-none">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-moss" />
          <p className="text-muted-foreground">
            Karibu! Tumekutumia barua pepe. <span className="text-foreground">Bonyeza kiungo cha kuthibitisha</span> ili kukamilisha usajili. Kama huioni, angalia folda ya spam.
          </p>
        </div>
      ) : (
        <>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Makala moja mpya kila wiki kwa barua pepe, kuhusu tovuti, teknolojia na biashara Tanzania. Hakuna spam, na unaweza kujiondoa wakati wowote.
          </p>
          <form onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Company <input name="company" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <div className="flex-1">
              <label htmlFor={`${id}-email`} className="sr-only">
                Barua pepe
              </label>
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                placeholder="barua.pepe@mfano.com"
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : undefined}
                className="w-full rounded-full border border-white/15 bg-white/[0.06] px-5 py-3.5 text-base text-foreground placeholder:text-muted-foreground/70 transition-colors hover:border-white/30 focus:border-moss focus:outline-none aria-[invalid=true]:border-destructive"
              />
            </div>
            <button
              type="submit"
              disabled={status === "sending"}
              className="magnet inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-moss px-7 py-3 font-semibold text-moss-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {status === "sending" && <Loader2 className="h-4 w-4 animate-spin" />}
              {status === "sending" ? "Inatuma…" : "Jiunge"}
            </button>
          </form>
          {error && (
            <p id={`${id}-error`} role="alert" className="mt-3 text-sm text-destructive">
              {error}
            </p>
          )}
        </>
      )}
    </section>
  )
}
