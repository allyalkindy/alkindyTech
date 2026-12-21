import { NextResponse } from "next/server"
import { Ratelimit } from "@upstash/ratelimit"
import { redis } from "@/lib/services/redisRateLimiter"
import { buildContactEmail } from "@/lib/contact-email"
import { CONTACT_SERVICES, validateContact, type ContactInput } from "@/lib/contact"

export const runtime = "nodejs"

const limiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 h"),
  prefix: "ratelimit:contact",
})

// 1. Keep a copy in the database, so nothing is lost if email fails.
async function save(data: ContactInput) {
  await redis.lpush("contact:submissions", JSON.stringify({ ...data, receivedAt: new Date().toISOString() }))
  await redis.ltrim("contact:submissions", 0, 999)
}

// 2. Email it, with the visitor as reply-to so replying is one tap.
async function sendEmail(data: ContactInput) {
  const key = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO
  if (!key || !to) throw new Error("RESEND_API_KEY or CONTACT_TO is not set")

  const service = CONTACT_SERVICES[data.service]
  const { html, text } = buildContactEmail(data, service)

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || "kindyTech <onboarding@resend.dev>",
      to: [to],
      reply_to: data.email,
      subject: `New enquiry from ${data.name.replace(/[\r\n]+/g, " ")} (${service})`,
      html,
      text,
    }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`Resend answered ${res.status}`)
}

export async function POST(req: Request) {
  try {
    const ip = (req.headers.get("x-forwarded-for") ?? "127.0.0.1").split(",")[0].trim()
    const { success } = await limiter.limit(ip)
    if (!success) {
      return NextResponse.json(
        { error: "You've sent several messages already. Please try again in an hour, or message us on WhatsApp." },
        { status: 429 },
      )
    }

    const body = await req.json().catch(() => null)

    // Bots fill the hidden field and submit instantly; pretend it worked.
    const tooFast = typeof body?.elapsed === "number" && body.elapsed < 2500
    if ((typeof body?.company === "string" && body.company) || tooFast) return NextResponse.json({ ok: true })

    const { data, errors } = validateContact(body)
    if (!data) return NextResponse.json({ error: "Please check the highlighted fields.", errors }, { status: 400 })

    const [saved, emailed] = await Promise.allSettled([save(data), sendEmail(data)])
    if (saved.status === "rejected") console.error("CONTACT_SAVE_FAILED:", saved.reason?.message)
    if (emailed.status === "rejected") console.error("CONTACT_EMAIL_FAILED:", emailed.reason?.message)

    if (saved.status === "rejected" && emailed.status === "rejected") {
      return NextResponse.json(
        { error: "We couldn't send your message just now. Please message us on WhatsApp or email instead." },
        { status: 503 },
      )
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("CONTACT_ROUTE_ERROR:", err instanceof Error ? err.message : err)
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 })
  }
}
