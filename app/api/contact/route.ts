import { NextResponse } from "next/server"
import { Ratelimit } from "@upstash/ratelimit"
import { redis } from "@/lib/services/redisRateLimiter"
import { notSentProblem, problemResponse } from "@/lib/errors"
import { buildConfirmationEmail, buildContactEmail } from "@/lib/contact-email"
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

async function send(payload: Record<string, unknown>) {
  const key = process.env.RESEND_API_KEY
  if (!key) throw new Error("RESEND_API_KEY is not set")
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.CONTACT_FROM || "kindyTech <onboarding@resend.dev>", ...payload }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`Resend answered ${res.status}`)
}

// 2. Email it to us, with the visitor as reply-to so replying is one tap.
async function notifyOwner(data: ContactInput) {
  const to = process.env.CONTACT_TO
  if (!to) throw new Error("CONTACT_TO is not set")
  const service = CONTACT_SERVICES[data.service]
  const { html, text } = buildContactEmail(data, service)
  await send({
    to: [to],
    reply_to: data.email,
    subject: `New enquiry from ${data.name.replace(/[\r\n]+/g, " ")} (${service})`,
    html,
    text,
  })
}

// 3. Send the visitor a copy. Replies land in our inbox.
async function confirmToVisitor(data: ContactInput) {
  const { html, text } = buildConfirmationEmail(data, CONTACT_SERVICES[data.service])
  await send({
    to: [data.email],
    reply_to: process.env.CONTACT_TO,
    subject: "We received your message | kindyTech",
    html,
    text,
  })
}

export async function POST(req: Request) {
  try {
    const ip = (req.headers.get("x-forwarded-for") ?? "127.0.0.1").split(",")[0].trim()
    const { success } = await limiter.limit(ip)
    if (!success) {
      return problemResponse(
        {
          kind: "busy",
          title: "We already have your messages",
          detail: "Several messages came from you in the last hour, so the form is taking a short break. That keeps spam out.",
          tips: ["Send anything you want to add on WhatsApp.", "Or use the form again in an hour."],
          code: "CONTACT-LIMIT",
        },
        429,
      )
    }

    const body = await req.json().catch(() => null)

    // Bots fill the hidden field and submit instantly; pretend it worked.
    const tooFast = typeof body?.elapsed === "number" && body.elapsed < 2500
    if ((typeof body?.company === "string" && body.company) || tooFast) return NextResponse.json({ ok: true })

    const { data, errors } = validateContact(body)
    if (!data) return NextResponse.json({ error: "Please check the highlighted fields.", errors }, { status: 400 })

    const [saved, emailed, confirmed] = await Promise.allSettled([save(data), notifyOwner(data), confirmToVisitor(data)])
    if (saved.status === "rejected") console.error("CONTACT_SAVE_FAILED:", saved.reason?.message)
    if (emailed.status === "rejected") console.error("CONTACT_EMAIL_FAILED:", emailed.reason?.message)
    // Not worth failing the form over: we already have their message.
    if (confirmed.status === "rejected") console.error("CONTACT_CONFIRMATION_FAILED:", confirmed.reason?.message)

    if (saved.status === "rejected" && emailed.status === "rejected") {
      return problemResponse(notSentProblem, 503)
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("CONTACT_ROUTE_ERROR:", err instanceof Error ? err.message : err)
    return problemResponse(notSentProblem, 500)
  }
}
