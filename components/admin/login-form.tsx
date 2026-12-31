"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react"

export function LoginForm() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [shown, setShown] = useState(false)
  const [error, setError] = useState("")

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError("")
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: new FormData(e.currentTarget).get("password") }) })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.error || "The server couldn't check your password. Try again in a minute.")
      router.push("/admin/subscribers")
      router.refresh()
    } catch (err) {
      setError(err instanceof TypeError || !(err instanceof Error) ? "No answer from the server. Check your connection and try again." : err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md lg:pt-5">
      <label htmlFor="password" className="block text-lg font-semibold">
        Password
      </label>
      <div className="relative mt-3">
        <input
          id="password"
          name="password"
          type={shown ? "text" : "password"}
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          required
          aria-invalid={!!error}
          aria-describedby={error ? "login-error login-note" : "login-note"}
          className="h-16 w-full rounded-full border-2 border-[#0A0B10] bg-white pl-6 pr-16 text-lg text-[#0A0B10] outline-offset-4 focus-visible:outline-[color:var(--ink)]"
        />
        <button
          type="button"
          onClick={() => setShown(!shown)}
          aria-label={shown ? "Hide password" : "Show password"}
          className="absolute right-2 top-2 flex h-12 w-12 items-center justify-center rounded-full text-[#0A0B10] hover:bg-[#0A0B10]/10 focus-visible:outline-[#0A0B10]"
        >
          {shown ? <EyeOff aria-hidden className="h-5 w-5" /> : <Eye aria-hidden className="h-5 w-5" />}
        </button>
      </div>
      {error && (
        <p id="login-error" role="alert" className="mt-3 rounded-2xl bg-[#FFC9B8] px-5 py-3.5 font-medium leading-snug text-[#0A0B10]">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className="magnet mt-4 inline-flex min-h-14 items-center gap-2.5 rounded-full bg-[#C6F432] px-8 text-lg font-semibold text-[#0A0B10] disabled:opacity-70">
        {busy ? "Checking…" : "Log in"}
        {busy ? <Loader2 aria-hidden className="h-5 w-5 animate-spin" /> : <ArrowRight aria-hidden className="h-5 w-5" />}
      </button>
      <p id="login-note" className="mt-4">You stay logged in for 8 hours on this device.</p>
    </form>
  )
}
