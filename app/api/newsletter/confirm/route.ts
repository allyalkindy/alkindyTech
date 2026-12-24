import { NextResponse } from "next/server"
import { confirmSubscription, readToken } from "@/lib/newsletter"

export const runtime = "nodejs"

// POST only: email scanners open links with GET, and must not be able to
// confirm or unsubscribe anyone. Mail apps' one-click unsubscribe uses POST too.
export async function POST(req: Request) {
  const url = new URL(req.url)
  let token = url.searchParams.get("t")
  if (!token) token = (await req.json().catch(() => null))?.token ?? null
  const email = readToken("confirm", token)
  if (!email) return NextResponse.json({ error: "Kiungo si sahihi au kimeharibika." }, { status: 400 })
  try {
    await confirmSubscription(email)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("NEWSLETTER_CONFIRM_FAILED:", err instanceof Error ? err.message : err)
    return NextResponse.json({ error: "Kuna tatizo. Tafadhali jaribu tena." }, { status: 500 })
  }
}
