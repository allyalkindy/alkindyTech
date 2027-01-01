"use client"

import { useState } from "react"
import { Field, main, PasswordField, Problem, ProfileFields, useAction } from "./form"
import { Icon } from "./icons"
import { api, refresh } from "./store"
import { Wordmark } from "./today"

type Mode = "signup" | "login" | "forgot" | "reset"

const words: Record<Mode, { title: string; text: string; button: string }> = {
  signup: { title: "Create your account", text: "Your streaks stay safe on any phone or computer.", button: "Create account" },
  login: { title: "Welcome back", text: "Log in to mark today.", button: "Log in" },
  forgot: { title: "Forgot your password?", text: "Type your email and we’ll send you a 6-digit code.", button: "Send the code" },
  reset: { title: "Check your email", text: "If this address has an account, a code is on its way. It works for 15 minutes.", button: "Save and log in" },
}
const swap = "inline-flex min-h-11 items-center text-sm font-semibold text-moss hover:underline"

const COLUMNS = 9
// Like the map of a year: pale days at the start, strong ones at the end.
const shades = ["#161a27", "#143a22", "#1b6a33", "#28a047", "#39d65f"]
const Art = () => (
  <svg viewBox="0 0 356 396" preserveAspectRatio="xMidYMid slice" aria-hidden className="cm-art absolute inset-0 h-full w-full">
    {Array.from({ length: 90 }, (_, i) => {
      const [x, y] = [i % COLUMNS, Math.floor(i / COLUMNS)]
      const shade = Math.max(0, Math.min(4, Math.floor(y / 2.6 + ((i * 7) % 11) / 4 - 1)))
      return <rect key={i} x={x * 40} y={y * 40} width="36" height="36" rx="10" fill={shades[shade]} style={{ animationDelay: `${i * 8}ms` }} />
    })}
  </svg>
)

/** `known` is the email last used on this device, if there is one. */
export function Auth({ known }: { known: string }) {
  // A phone opens on a first screen with two buttons; a computer shows the form beside it.
  const [welcome, setWelcome] = useState(!known)
  const [mode, setMode] = useState<Mode>(known ? "login" : "signup")
  const [email, setEmail] = useState(known)
  const { busy, error, run, clear } = useAction()
  const go = (next: Mode) => {
    setMode(next)
    setWelcome(false)
    clear()
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const body = { ...Object.fromEntries(new FormData(e.currentTarget)), email }
    await run(async () => {
      await api("POST", `account/${mode}`, body)
      if (mode === "forgot") go("reset")
      else await refresh()
    })
  }

  const w = words[mode]
  const login = mode === "login"
  return (
    <div className="flex min-h-[100dvh] flex-col text-[15px] leading-[1.45] lg:grid lg:grid-cols-2">
      <div className={`flex-1 flex-col ${welcome ? "flex" : "hidden lg:flex"} lg:p-4`}>
        <div className="relative min-h-[16rem] flex-1 overflow-hidden lg:rounded-[2rem]"><Art /></div>
        <div className="px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-7 lg:hidden">
          <p className="text-[34px] leading-none"><Wordmark /></p>
          <h1 className="mt-3 text-[17px] text-[#a6adc4]">Pick a goal. Mark it every day. Watch your year turn green.</h1>
          <button type="button" onClick={() => go("signup")} className={`${main} mt-6 w-full`}>Create account</button>
          <button type="button" onClick={() => go("login")} className="mt-2.5 min-h-12 w-full rounded-[15px] bg-white/10 text-[15px] font-semibold active:opacity-60">Log in</button>
          <p className="mt-4 text-center text-[13px] text-[#a6adc4]">Free, by <a href="/" className="font-semibold text-white">kindyTech</a></p>
        </div>
      </div>

      <div className={`mx-auto w-full max-w-md flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(0.5rem,env(safe-area-inset-top))] lg:max-w-sm lg:justify-center lg:px-0 ${welcome ? "hidden lg:flex" : "flex min-h-[100dvh]"}`}>
        <button type="button" aria-label="Back" onClick={() => (mode === "forgot" || mode === "reset" ? go("login") : setWelcome(true))} className="-ml-3 flex h-11 w-11 items-center justify-center rounded-full active:bg-white/10 lg:hidden"><Icon name="arrow-left" /></button>
        <p className="mb-8 hidden text-3xl lg:block"><Wordmark /></p>
        <h1 className="cm-title mt-2 text-[26px] leading-tight lg:mt-0">{w.title}</h1>
        <p className="mt-1.5 text-[#a6adc4]">{w.text}</p>
        <form key={mode} onSubmit={onSubmit} className="mt-5 space-y-3.5">
          {mode === "signup" && <ProfileFields error={error} />}
          <Field
            label={login ? "Email or username" : "Email"}
            icon={login ? "user" : "envelope-simple"}
            name="email"
            type={login ? "text" : "email"}
            inputMode="email"
            autoComplete={login ? "username" : "email"}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          {mode === "reset" && <Field label="6-digit code" icon="key" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" title="The 6 digits from the email" required error={error} className="tracking-[0.25em]" />}
          {mode !== "forgot" && <PasswordField label={mode === "reset" ? "New password" : "Password"} fresh={!login} error={error} />}
          {error && !error.field && <Problem>{error.text}</Problem>}
          <button type="submit" disabled={busy} className={`${main} !mt-5 w-full`}>{busy ? "One moment…" : w.button}</button>
        </form>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6">
          {mode === "signup" ? (
            <button type="button" className={swap} onClick={() => go("login")}>I already have an account</button>
          ) : (
            <button type="button" className={swap} onClick={() => go("signup")}>Create an account</button>
          )}
          {mode === "login" && <button type="button" className={swap} onClick={() => go("forgot")}>Forgot password?</button>}
          {(mode === "forgot" || mode === "reset") && <button type="button" className={swap} onClick={() => go(mode === "reset" ? "forgot" : "login")}>{mode === "reset" ? "Send a new code" : "Back to log in"}</button>}
        </div>
        <p className="mt-auto pt-8 text-[13px] text-[#a6adc4] lg:mt-0">
          A free tool by <a href="/" className="font-semibold text-white">kindyTech</a>. <a href="/privacy" className="font-semibold text-white underline underline-offset-2">How we handle your data</a>
        </p>
      </div>
    </div>
  )
}
