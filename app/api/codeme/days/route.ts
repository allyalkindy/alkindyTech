import { NextResponse } from "next/server"
import { answer, currentUser, fail } from "@/lib/account"
import { isDay } from "@/lib/codeme/days"
import { pressedThatDay, saveDays, type Change } from "@/lib/codeme/store"

export const runtime = "nodejs"

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

// Each change says how a day should end up, not "flip it", so the app can
// safely send the same one twice after a lost connection.
export const PUT = (req: Request) =>
  answer(req, async () => {
    const user = await currentUser()
    if (!user) return fail(401, "Log in first.")
    const body = await req.json().catch(() => null)
    const list: unknown[] = Array.isArray(body?.changes) ? body.changes.slice(0, 500) : []
    const zone = typeof body?.zone === "string" ? body.zone : ""
    const changes: Change[] = []
    const refused: string[] = []
    for (const c of list) {
      const x = c as (Partial<Change> & { at?: unknown }) | null
      if (!x || typeof x.id !== "string" || !UUID.test(x.id) || !isDay(x.day) || typeof x.done !== "boolean") continue
      if (pressedThatDay(x.day, x.at, zone)) changes.push({ id: x.id, day: x.day, done: x.done })
      else refused.push(`${x.id}|${x.day}`)
    }
    if (changes.length) await saveDays(user.id, changes)
    return NextResponse.json({ refused }, { headers: { "Cache-Control": "no-store" } })
  })
