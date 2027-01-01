import { after, NextResponse } from "next/server"
import { Ratelimit } from "@upstash/ratelimit"
import { redis } from "@/lib/services/redisRateLimiter"
import { answer, checkLogin, createUser, currentUser, deleteUser, endSession, fail, newPasswordCode, PASSWORD_MAX, PASSWORD_MIN, redeemCode, startSession, updateProfile } from "@/lib/account"
import { EMAIL_RE, normalizeEmail, sendEmail } from "@/lib/newsletter"
import { buildCodeEmail } from "@/lib/codeme/email"
import { cleanName, cleanUsername, usernameProblem } from "@/lib/profile"

export const runtime = "nodejs"

// Many people share one address on mobile networks, so the strict limit is per
// email and the one per network is loose.
const perEmail = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(8, "15 m"), prefix: "ratelimit:account" })
const perNetwork = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(60, "15 m"), prefix: "ratelimit:account-ip" })
const codes = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(3, "1 h"), prefix: "ratelimit:account-code" })

const ok = (body: object = { ok: true }) => NextResponse.json(body, { headers: { "Cache-Control": "no-store" } })

export async function POST(req: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params
  return answer(req, async () => {
    if (action === "logout") {
      await endSession()
      return ok()
    }
    if (!["signup", "login", "forgot", "reset", "delete", "profile"].includes(action)) return fail(404, "Not found.")

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
    const signedIn = action === "delete" || action === "profile"
    const user = signedIn ? await currentUser() : null
    if (signedIn && !user) return fail(401, "Log in first.")
    // People can log in with either one; everything else needs the email.
    const byName = action === "login" && typeof body?.email === "string" && !body.email.trim().slice(1).includes("@")
    const email = user?.email ?? (byName ? cleanUsername(body?.email) : normalizeEmail(body?.email))
    const password = typeof body?.password === "string" ? body.password : ""
    const name = cleanName(body?.name)
    const username = cleanUsername(body?.username)
    if (byName ? usernameProblem(email) : !EMAIL_RE.test(email)) return byName ? fail(401, "The email, username or password isn't right.") : fail(400, "That email address doesn't look complete.", "email")

    const ip = (req.headers.get("x-forwarded-for") ?? "127.0.0.1").split(",")[0].trim()
    const limits = await Promise.all([perNetwork.limit(ip), perEmail.limit(`${action}:${email}`)])
    if (limits.some((l) => !l.success)) return fail(429, "Too many tries. Wait 15 minutes, then try again.")

    if (action === "forgot") {
      if (!(await codes.limit(email)).success) return fail(429, "We already sent a few codes. Check your inbox and spam, or try again in an hour.")
      // The work happens after the answer, so the answer never shows whether the address has an account.
      after(async () => {
        try {
          const code = await newPasswordCode(email)
          if (code) await sendEmail(email, `${code} is your codeMe code`, buildCodeEmail(code))
        } catch (err) {
          console.error("PASSWORD_CODE_FAILED:", err instanceof Error ? err.message : err)
        }
      })
      return ok()
    }

    if (action === "login") {
      const found = await checkLogin(email, password.slice(0, PASSWORD_MAX))
      if (!found) return fail(401, "The email, username or password isn't right.")
      await startSession(found.id)
      return ok()
    }

    if (action === "delete") {
      if (!(await checkLogin(email, password.slice(0, PASSWORD_MAX)))) return fail(403, "That password isn't right.", "password")
      await endSession()
      await deleteUser(user!.id)
      return ok()
    }

    if (action === "signup" || action === "profile") {
      if (!name) return fail(400, "Write your name.", "name")
      const problem = usernameProblem(username)
      if (problem) return fail(400, problem, "username")
    }
    if (action === "profile") return (await updateProfile(user!.id, name, username)) ? ok({ name, username }) : fail(409, "That username is taken. Try another one.", "username")

    if (password.length < PASSWORD_MIN) return fail(400, `Use at least ${PASSWORD_MIN} characters for the password.`, "password")
    if (password.length > PASSWORD_MAX) return fail(400, "That password is too long.", "password")

    if (action === "reset") {
      const code = typeof body?.code === "string" ? body.code.replace(/\D/g, "") : ""
      const found = code.length === 6 ? await redeemCode(email, code, password) : null
      if (!found) return fail(400, "That code isn't right or has run out. Check it, or ask for a new one.", "code")
      await startSession(found.id)
      return ok()
    }

    const made = await createUser({ email, password, name, username })
    if ("taken" in made) return made.taken === "email" ? fail(409, "This email already has an account. Log in instead.", "email") : fail(409, "That username is taken. Try another one.", "username")
    await startSession(made.id)
    return ok()
  })
}
