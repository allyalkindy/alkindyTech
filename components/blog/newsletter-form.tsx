"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { CheckCircle2, Loader2 } from "lucide-react"
import { ErrorPanel } from "@/components/site/error-panel"
import { newsletterOfflineProblem, newsletterProblem, readProblem, type Problem } from "@/lib/errors"

type Status = "idle" | "sending" | "sent"

export function NewsletterForm({ id = "newsletter", heading = "Pata makala mpya kila wiki", preview }: { id?: string; heading?: string; preview?: { title: string; cover: { url: string } | null } }) {
  const [status, setStatus] = useState<Status>("idle")
  // `error` is about the address itself; `problem` is about sending it.
  const [error, setError] = useState("")
  const [problem, setProblem] = useState<Problem | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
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
      setError(email ? "Barua pepe hii haijakamilika. Mfano: jina@gmail.com" : "Andika barua pepe yako kwanza.")
      return
    }
    setError("")
    setProblem(null)
    setStatus("sending")
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company: form.get("company"), elapsed: Date.now() - openedAt.current }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        setProblem(readProblem(body, newsletterProblem))
        setStatus("idle")
        return
      }
      setStatus("sent")
    } catch {
      setProblem(newsletterOfflineProblem)
      setStatus("idle")
    }
  }

  return (
    <section id={id} lang="sw" aria-labelledby={`${id}-title`} className={`lime sheet overflow-hidden p-7 sm:p-12 ${preview ? "lg:grid lg:grid-cols-[1.3fr_1fr] lg:gap-14 lg:!py-0 lg:pr-16" : ""}`}>
      <div className="lg:py-16">
      <h2 id={`${id}-title`} className="font-serif text-[2.75rem] leading-[1.02] tracking-[-0.015em] text-foreground sm:text-6xl">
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
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Makala moja mpya kila wiki kwa barua pepe, kuhusu tovuti, teknolojia na biashara Tanzania. Hakuna spam, na unaweza kujiondoa wakati wowote.
          </p>
          <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-3 sm:flex-row">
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
                className="w-full rounded-full border border-foreground/25 bg-white/70 px-5 py-3.5 text-base text-foreground placeholder:text-muted-foreground transition-colors hover:border-foreground/45 focus:border-ring focus:outline-none aria-[invalid=true]:border-destructive"
              />
            </div>
            <button
              type="submit"
              disabled={status === "sending"}
              className="magnet inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-foreground px-7 py-3 font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {status === "sending" && <Loader2 className="h-4 w-4 animate-spin" />}
              {status === "sending" ? "Inatuma…" : "Jiunge"}
            </button>
          </form>
          {error && (
            <p id={`${id}-error`} role="alert" className="mt-3 text-sm font-semibold text-foreground">
              {error}
            </p>
          )}
          {problem && (
            <div className="mt-6">
              <ErrorPanel problem={problem} onRetry={() => formRef.current?.requestSubmit()} retryLabel="Jaribu tena" lang="sw" />
            </div>
          )}
        </>
      )}
      </div>

      {/* What arrives in the inbox: the latest article on its way out of the envelope. */}
      {preview && (
        <div aria-hidden className="relative -mb-12 mt-10 hidden min-h-[19rem] sm:block lg:mb-0 lg:mt-0">
          <div className="absolute inset-x-[8%] top-0 -rotate-3 rounded-[1.5rem] bg-white p-4 text-[#0A0B10] shadow-[0_24px_50px_-18px_rgba(10,11,16,0.5)] lg:top-10">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-serif text-lg italic leading-none text-[#3D50E0]">kindy<span className="font-sans font-bold not-italic text-[#0A0B10]">Tech</span></span>
              <span className="ml-auto text-[#4C5063]">Makala mpya</span>
            </div>
            {preview.cover && (
              <span className="relative mt-3 block aspect-[16/8] overflow-hidden rounded-xl">
                <Image src={preview.cover.url} alt="" fill sizes="400px" className="object-cover" />
              </span>
            )}
            <p className="mb-20 mt-3 font-serif text-xl leading-tight">{preview.title}</p>
          </div>
          <svg viewBox="0 0 400 190" className="absolute inset-x-0 bottom-0 h-[38%] w-full" preserveAspectRatio="none">
            <path d="M0 14 185 122q15 9 30 0L400 14v176H0Z" fill="#23264A" />
            <path d="M0 190 170 98M400 190 230 98" stroke="#6B7BFF" strokeWidth="2.5" fill="none" />
          </svg>
        </div>
      )}
    </section>
  )
}
