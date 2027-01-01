import { createHmac, timingSafeEqual } from "node:crypto"
import { redis } from "@/lib/services/redisRateLimiter"
import { SITE_URL } from "@/lib/seo"
import type { Post } from "@/lib/blog"
import { buildConfirmEmail, buildPostEmail } from "@/lib/newsletter-email"

const SUBSCRIBERS = "newsletter:subscribers" // hash: email -> { status, at }
const SENT = "newsletter:sent" // set of post ids already emailed

type Status = "pending" | "confirmed" | "unsubscribed"
type Entry = { status: Status; at: string }
export type Action = "confirm" | "unsubscribe"

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const normalizeEmail = (v: unknown) => (typeof v === "string" ? v.trim().toLowerCase().slice(0, 254) : "")

const secret = () => process.env.NEWSLETTER_SECRET || ""
export const newsletterReady = () => Boolean(secret() && process.env.RESEND_API_KEY && process.env.UPSTASH_REDIS_REST_URL)

// Links in emails carry the address and a signature, so nothing has to be
// stored to check them and nobody can unsubscribe someone else.
const sign = (action: Action, email: string) => createHmac("sha256", secret()).update(`${action}:${email}`).digest("base64url")

export function makeToken(action: Action, email: string) {
  return `${Buffer.from(email).toString("base64url")}.${sign(action, email)}`
}

export function readToken(action: Action, token: unknown): string | null {
  if (typeof token !== "string" || !secret()) return null
  const [enc, sig] = token.split(".")
  if (!enc || !sig) return null
  const email = Buffer.from(enc, "base64url").toString()
  const good = Buffer.from(sign(action, email))
  const got = Buffer.from(sig)
  return good.length === got.length && timingSafeEqual(good, got) && EMAIL_RE.test(email) ? email : null
}

export const linkFor = (action: Action, email: string) => `${SITE_URL}/newsletter/${action}?t=${makeToken(action, email)}`

async function resend(path: string, payload: unknown) {
  const key = process.env.RESEND_API_KEY
  if (!key) throw new Error("RESEND_API_KEY is not set")
  const res = await fetch(`https://api.resend.com${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error(`Resend answered ${res.status}`)
}

const from = () => process.env.NEWSLETTER_FROM || process.env.CONTACT_FROM || "kindyTech <onboarding@resend.dev>"

async function record(email: string) {
  const r = (await redis.hget<Entry | string>(SUBSCRIBERS, email)) ?? null
  return typeof r === "string" ? (JSON.parse(r) as Entry) : r
}
const save = (email: string, status: Status) => redis.hset(SUBSCRIBERS, { [email]: { status, at: new Date().toISOString() } })

/** One plain email to one person. */
export const sendEmail = (to: string, subject: string, { html, text }: { html: string; text: string }) =>
  resend("/emails", { from: from(), to: [to], subject, html, text })

// Anyone can type any address, so nobody is added to the list until they
// click the link we email them (double opt-in).
export async function requestSubscription(email: string) {
  const existing = await record(email)
  if (existing?.status === "confirmed") return
  await save(email, "pending")
  const { html, text } = buildConfirmEmail(linkFor("confirm", email))
  await resend("/emails", { from: from(), to: [email], subject: "Thibitisha usajili wako | kindyTech", html, text })
}

export async function confirmSubscription(email: string) {
  await save(email, "confirmed")
}
export async function unsubscribe(email: string) {
  await save(email, "unsubscribed")
}

async function confirmedEmails() {
  const all = (await redis.hgetall<Record<string, Entry | string>>(SUBSCRIBERS)) ?? {}
  return Object.entries(all)
    .filter(([, v]) => (typeof v === "string" ? JSON.parse(v) : v).status === "confirmed")
    .map(([email]) => email)
}

export type SubscriberRow = { email: string; status: Status; at: string }

// For the private admin page. Newest first.
export async function listSubscribers(): Promise<SubscriberRow[]> {
  const all = (await redis.hgetall<Record<string, Entry | string>>(SUBSCRIBERS)) ?? {}
  return Object.entries(all)
    .map(([email, v]) => {
      const e = typeof v === "string" ? (JSON.parse(v) as Entry) : v
      return { email, status: e.status, at: e.at }
    })
    .sort((a, b) => b.at.localeCompare(a.at))
}

export const subscriberCount = async () => (await confirmedEmails()).length

// Emails a published post to everyone confirmed. The post id is claimed first,
// so publishing the same post twice can never mail the list twice.
export async function sendPostNewsletter(post: Post) {
  if (!newsletterReady()) return { sent: 0, skipped: "not configured" }
  if ((await redis.sadd(SENT, post._id)) === 0) return { sent: 0, skipped: "already sent" }

  const emails = await confirmedEmails()
  let sent = 0
  try {
    for (let i = 0; i < emails.length; i += 100) {
      const batch = emails.slice(i, i + 100).map((to) => {
        const unsub = linkFor("unsubscribe", to)
        const { html, text } = buildPostEmail(post, unsub)
        return {
          from: from(),
          to: [to],
          subject: post.title,
          html,
          text,
          headers: {
            "List-Unsubscribe": `<${SITE_URL}/api/newsletter/unsubscribe?t=${makeToken("unsubscribe", to)}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        }
      })
      await resend("/emails/batch", batch)
      sent += batch.length
      if (i + 100 < emails.length) await new Promise((r) => setTimeout(r, 700)) // stay under Resend's rate limit
    }
  } catch (err) {
    console.error("NEWSLETTER_SEND_FAILED:", err instanceof Error ? err.message : err, `after ${sent}/${emails.length}`)
    // Nothing went out: free the post so a re-publish can try again.
    if (sent === 0) await redis.srem(SENT, post._id)
  }
  return { sent, total: emails.length }
}
