"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Icon, type IconName } from "./icons"
import { ApiError } from "./store"

export const main = "inline-flex min-h-12 items-center justify-center gap-2 rounded-[15px] bg-moss px-6 text-[15px] font-semibold text-[#0A0B10] transition-opacity hover:opacity-90 active:opacity-70 disabled:opacity-60"

export const Problem = ({ children, id }: { children: React.ReactNode; id?: string }) => (
  <p id={id} role="alert" className="rounded-[14px] bg-[#3a2420] px-4 py-3 text-sm font-medium leading-snug text-[#FFC9B8]">{children}</p>
)

interface Trouble {
  text: string
  field?: string
}

/** Runs a request from a form and keeps its busy and error state. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<Trouble | null>(null)
  const run = async (work: () => Promise<unknown>) => {
    setBusy(true)
    setError(null)
    try {
      await work()
      return true
    } catch (err) {
      setError({ text: err instanceof Error ? err.message : "Something went wrong. Try again.", field: err instanceof ApiError ? err.field : undefined })
      return false
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, run, clear: () => setError(null) }
}

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "name"> & { name: string; label: string; icon: IconName; hint?: string; error?: Trouble | null; end?: React.ReactNode }

/** An input with its picture, its hint, and its own error right below it. */
export function Field({ label, icon, hint, error, end, className = "", ...input }: InputProps) {
  const id = useId()
  const ref = useRef<HTMLInputElement>(null)
  const wrong = error?.field === input.name
  useEffect(() => {
    if (wrong) ref.current?.focus()
  }, [wrong, error])
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium">{label}</label>
      <div className="relative">
        <Icon name={icon} className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-[#8b92ad]" />
        <input ref={ref} id={id} {...input} aria-invalid={wrong || undefined} aria-describedby={wrong ? `${id}-error` : hint ? `${id}-hint` : undefined} className={`cm-field ${end ? "!pr-12" : ""} ${className}`} />
        {end}
      </div>
      {wrong ? <p id={`${id}-error`} role="alert" className="mt-1.5 text-[13px] font-medium leading-snug text-[#FFC9B8]">{error.text}</p> : hint && <p id={`${id}-hint`} className="mt-1.5 text-[13px] leading-snug text-[#a6adc4]">{hint}</p>}
    </div>
  )
}

export function PasswordField({ label, fresh, error }: { label: string; fresh?: boolean; error?: Trouble | null }) {
  const [shown, setShown] = useState(false)
  return (
    <Field
      label={label}
      icon="lock-simple"
      name="password"
      type={shown ? "text" : "password"}
      autoComplete={fresh ? "new-password" : "current-password"}
      minLength={fresh ? 8 : undefined}
      maxLength={200}
      required
      hint={fresh ? "At least 8 characters" : undefined}
      error={error}
      end={
        <button type="button" aria-label={shown ? "Hide password" : "Show password"} onClick={() => setShown(!shown)} className="absolute right-0.5 top-0.5 flex h-11 w-11 items-center justify-center rounded-xl text-[#a6adc4] hover:bg-white/10">
          <Icon name={shown ? "eye-slash" : "eye"} />
        </button>
      }
    />
  )
}

/** Name and username, for signing up and for changing them later. */
export function ProfileFields({ name, username, error }: { name?: string; username?: string; error: Trouble | null }) {
  const [user, setUser] = useState(username ?? "")
  return (
    <>
      <Field label="Name" icon="user" name="name" autoComplete="name" autoCapitalize="words" maxLength={50} required defaultValue={name} error={error} />
      <Field label="Username" icon="at" name="username" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={21} required value={user} onChange={(e) => setUser(e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ""))} hint="3 to 20 letters or numbers" error={error} />
    </>
  )
}
