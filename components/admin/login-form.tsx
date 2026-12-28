"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

export function LoginForm() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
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
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-semibold text-foreground">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={!!error}
          aria-describedby={error ? "login-error" : undefined}
          className="w-full rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3.5 text-base text-foreground focus:border-moss focus:outline-none aria-[invalid=true]:border-destructive"
        />
      </div>
      <button type="submit" disabled={busy} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-moss px-8 py-3 font-semibold text-moss-foreground disabled:opacity-60">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        Log in
      </button>
      {error && (
        <p id="login-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  )
}
