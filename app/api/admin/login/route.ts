import { NextResponse } from "next/server"
import { Ratelimit } from "@upstash/ratelimit"
import { redis } from "@/lib/services/redisRateLimiter"
import { ADMIN_COOKIE, adminConfigured, newSession, passwordMatches } from "@/lib/admin-auth"

export const runtime = "nodejs"

// Few tries, so the password can't be guessed by trial and error.
const limiter = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(5, "15 m"), prefix: "ratelimit:admin" })

export async function POST(req: Request) {
  if (!adminConfigured()) return NextResponse.json({ error: "The admin page is switched off: ADMIN_PASSWORD is not set on the server." }, { status: 503 })
  const ip = (req.headers.get("x-forwarded-for") ?? "127.0.0.1").split(",")[0].trim()
  const { success } = await limiter.limit(ip)
  if (!success) return NextResponse.json({ error: "Too many tries. For safety, the login is closed for 15 minutes." }, { status: 429 })

  const body = await req.json().catch(() => null)
  if (!passwordMatches(body?.password)) return NextResponse.json({ error: "That password isn't right. Check capital letters, then try again." }, { status: 401 })

  const session = newSession()
  const res = NextResponse.json({ ok: true })
  res.cookies.set(ADMIN_COOKIE, session.value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: session.maxAge })
  return res
}
