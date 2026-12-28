import { NextResponse } from "next/server"
import { newsletterProblem, problemResponse } from "@/lib/errors"
import { unsubscribe, readToken } from "@/lib/newsletter"

export const runtime = "nodejs"

// POST only: email scanners open links with GET, and must not be able to
// confirm or unsubscribe anyone. Mail apps' one-click unsubscribe uses POST too.
export async function POST(req: Request) {
  const url = new URL(req.url)
  let token = url.searchParams.get("t")
  if (!token) token = (await req.json().catch(() => null))?.token ?? null
  const email = readToken("unsubscribe", token)
  if (!email) return problemResponse(
      {
        kind: "link",
        title: "Kiungo hiki hakifanyi kazi",
        detail: "Huenda kimekatika wakati wa kunakili, au ni cha zamani.",
        tips: ["Fungua barua pepe yetu ya karibuni, kisha bonyeza Jiondoe chini kabisa."],
        code: "JARIDA-KIUNGO",
      },
      400,
    )
  try {
    await unsubscribe(email)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("NEWSLETTER_UNSUBSCRIBE_FAILED:", err instanceof Error ? err.message : err)
    return problemResponse(newsletterProblem, 500)
  }
}
