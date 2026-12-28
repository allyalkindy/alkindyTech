"use client"

import { ErrorPanel } from "@/components/site/error-panel"
import { connectionProblem, notSentProblem, readProblem, type Problem } from "@/lib/errors"
import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react"
import { CONTACT_SERVICES, LIMITS, validateContact, type ContactErrors, type ContactService } from "@/lib/contact"

type Status = "idle" | "sending" | "sent"

const field =
  "w-full rounded-2xl border border-foreground/20 bg-foreground/[0.04] px-4 py-3.5 text-base text-foreground placeholder:text-muted-foreground transition-colors hover:border-foreground/45 focus:border-ring focus:outline-none aria-[invalid=true]:border-destructive"

function Field({ id, label, hint, error, optional, children }: { id: string; label: string; hint?: string; error?: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between text-sm font-semibold text-foreground">
        {label}
        <span className="text-xs font-normal text-muted-foreground">{optional ? "Optional" : "Required"}</span>
      </label>
      {children}
      {hint && !error && <p id={`${id}-note`} className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
      {error && <p id={`${id}-note`} className="mt-1.5 text-sm text-destructive">{error}</p>}
    </div>
  )
}

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle")
  const [errors, setErrors] = useState<ContactErrors>({})
  const [problem, setProblem] = useState<Problem | null>(null)
  const [service, setService] = useState<ContactService | "">("")
  const [sentTo, setSentTo] = useState({ name: "", email: "" })
  const openedAt = useRef(0)
  const formRef = useRef<HTMLFormElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    openedAt.current = Date.now()
    // Links from a service page arrive with that service already chosen.
    const query = new URLSearchParams(window.location.search)
    const wanted = query.get("service")
    if (wanted && wanted in CONTACT_SERVICES) setService(wanted as ContactService)
    // The sentence built above the footer becomes the start of the message.
    const brief = query.get("brief")?.slice(0, 200)
    const message = formRef.current?.querySelector<HTMLTextAreaElement>("[name=message]")
    if (brief && message && !message.value) message.value = `${brief}\n\n`
  }, [])
  useEffect(() => {
    if (status === "sent") doneRef.current?.focus()
  }, [status])

  const focusFirst = (errs: ContactErrors) => {
    const first = (["name", "email", "phone", "service", "message"] as const).find((k) => errs[k])
    if (first) formRef.current?.querySelector<HTMLElement>(first === "service" ? "input[name=service]" : `[name=${first}]`)?.focus()
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === "sending") return
    const form = new FormData(e.currentTarget)
    const values = Object.fromEntries(form) as Record<string, string>

    const { data, errors: found } = validateContact(values)
    if (!data) {
      setErrors(found ?? {})
      setProblem(null)
      focusFirst(found ?? {})
      return
    }

    setErrors({})
    setProblem(null)
    setStatus("sending")
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, company: values.company, elapsed: Date.now() - openedAt.current }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        if (body.errors) {
          setErrors(body.errors)
          focusFirst(body.errors)
        }
        // Marked fields already say what to change.
        if (!body.errors) setProblem(readProblem(body, notSentProblem))
        setStatus("idle")
        return
      }
      setSentTo({ name: data.name.split(" ")[0], email: data.email })
      setStatus("sent")
    } catch {
      setProblem(connectionProblem())
      setStatus("idle")
    }
  }

  if (status === "sent") {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="py-8 text-center outline-none sm:py-14">
        <CheckCircle2 className="mx-auto h-14 w-14 text-moss" />
        <h2 className="mt-6 font-serif text-3xl text-foreground sm:text-4xl">Thank you, {sentTo.name}.</h2>
        <p className="mx-auto mt-4 max-w-sm text-muted-foreground">
          Your message is with us. We&apos;ll reply to <span className="text-foreground">{sentTo.email}</span>.
        </p>
      </div>
    )
  }

  const describe = (k: keyof ContactErrors, hint?: boolean) => (errors[k] || hint ? `${k}-note` : undefined)

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-6">
      {/* Hidden from people; bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Field id="name" label="Your name" error={errors.name}>
        <input id="name" name="name" autoComplete="name" maxLength={LIMITS.name} aria-invalid={!!errors.name} aria-describedby={describe("name")} className={field} placeholder="Amina Juma" />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="email" label="Email" error={errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" maxLength={LIMITS.email} aria-invalid={!!errors.email} aria-describedby={describe("email")} className={field} placeholder="you@company.com" />
        </Field>
        <Field id="phone" label="WhatsApp or phone" optional error={errors.phone} hint="Include your country code.">
          <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={LIMITS.phone} aria-invalid={!!errors.phone} aria-describedby={describe("phone", true)} className={field} placeholder="+255 712 345 678" />
        </Field>
      </div>

      <fieldset aria-describedby={describe("service")}>
        <legend className="mb-2 flex w-full items-baseline justify-between text-sm font-semibold text-foreground">
          What do you need?
          <span className="text-xs font-normal text-muted-foreground">Required</span>
        </legend>
        <div className="flex flex-wrap gap-2.5">
          {(Object.entries(CONTACT_SERVICES) as [ContactService, string][]).map(([value, label]) => (
            <label key={value} className="cursor-pointer">
              <input
                type="radio"
                name="service"
                value={value}
                checked={service === value}
                onChange={() => setService(value)}
                className="peer sr-only"
              />
              <span className="flex min-h-11 items-center rounded-full border border-foreground/20 bg-foreground/[0.04] px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-foreground/45 peer-checked:border-moss peer-checked:bg-moss peer-checked:text-moss-foreground peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
                {label}
              </span>
            </label>
          ))}
        </div>
        {errors.service && <p id="service-note" className="mt-2 text-sm text-destructive">{errors.service}</p>}
      </fieldset>

      <Field id="message" label="Tell us about the project" error={errors.message}>
        <textarea id="message" name="message" rows={6} maxLength={LIMITS.message} aria-invalid={!!errors.message} aria-describedby={describe("message")} className={`${field} resize-y`} placeholder="What are you building, who is it for, and when would you like it live?" />
      </Field>

      {problem && (
        <ErrorPanel problem={problem} help={false} onRetry={() => formRef.current?.requestSubmit()}>
          <a href="https://wa.me/255655206601" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center rounded-full border-2 border-[#0A0B10] px-6 font-semibold">
            WhatsApp us
          </a>
        </ErrorPanel>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-moss py-4 text-base font-semibold text-moss-foreground disabled:opacity-70 sm:w-auto sm:px-9"
      >
        {status === "sending" ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" /> Sending…
          </>
        ) : (
          <>
            Send message <ArrowUpRight className="h-5 w-5" />
          </>
        )}
      </button>
      <p className="text-xs text-muted-foreground">We use your details only to reply to you.</p>
    </form>
  )
}
