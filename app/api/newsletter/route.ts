import { NextResponse } from "next/server"
import { Ratelimit } from "@upstash/ratelimit"
import { redis } from "@/lib/services/redisRateLimiter"
import { newsletterProblem, problemResponse } from "@/lib/errors"
import { EMAIL_RE, newsletterReady, normalizeEmail, requestSubscription } from "@/lib/newsletter"

export const runtime = "nodejs"

const limiter = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(5, "1 h"), prefix: "ratelimit:newsletter" })

export async function POST(req: Request) {
  try {
    if (!newsletterReady()) return problemResponse(newsletterProblem, 503)

    const ip = (req.headers.get("x-forwarded-for") ?? "127.0.0.1").split(",")[0].trim()
    const { success } = await limiter.limit(ip)
    if (!success) {
      return problemResponse(
        {
          kind: "busy",
          title: "Umejaribu mara nyingi",
          detail: "Tunapumzisha fomu kwa muda ili kuzuia barua taka.",
          tips: ["Angalia barua pepe yako. Huenda kiungo cha kuthibitisha tayari kimefika, hata kwenye spam.", "Kama hakipo, jaribu tena baada ya saa moja."],
          code: "JARIDA-MARA-NYINGI",
        },
        429,
      )
    }

    const body = await req.json().catch(() => null)
    // Bots fill the hidden field or submit instantly; pretend it worked.
    const tooFast = typeof body?.elapsed === "number" && body.elapsed < 1500
    if ((typeof body?.company === "string" && body.company) || tooFast) return NextResponse.json({ ok: true })

    const email = normalizeEmail(body?.email)
    if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Weka barua pepe sahihi." }, { status: 400 })

    await requestSubscription(email)
    // Same answer whether or not the address was already subscribed.
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("NEWSLETTER_SUBSCRIBE_FAILED:", err instanceof Error ? err.message : err)
    return problemResponse(newsletterProblem, 500)
  }
}
