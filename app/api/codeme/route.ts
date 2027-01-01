import { NextResponse } from "next/server"
import { answer, currentUser, fail, type User } from "@/lib/account"
import { MAX_STREAKS, NAME_MAX } from "@/lib/codeme/days"
import { guessIcon, isGoalIcon, type GoalIcon } from "@/lib/codeme/goals"
import { addStreak, changeStreak, listStreaks, removeStreak } from "@/lib/codeme/store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const reply = (body: object) => NextResponse.json(body, { headers: { "Cache-Control": "no-store" } })

const forUser = (req: Request, work: (user: User, body: { id: string; name: string; icon: GoalIcon }) => Promise<Response>) =>
  answer(req, async () => {
    const user = await currentUser()
    if (!user) return fail(401, "Log in first.")
    const raw = req.method === "GET" ? null : await req.json().catch(() => null)
    const name = typeof raw?.name === "string" ? raw.name.trim().replace(/\s+/g, " ").slice(0, NAME_MAX) : ""
    return work(user, { id: typeof raw?.id === "string" && UUID.test(raw.id) ? raw.id : "", name, icon: isGoalIcon(raw?.icon) ? raw.icon : guessIcon(name) })
  })

export const GET = (req: Request) => forUser(req, async (user) => reply({ email: user.email, name: user.name, username: user.username ?? "", streaks: await listStreaks(user.id) }))

export const POST = (req: Request) =>
  forUser(req, async (user, { name, icon }) => {
    if (!name) return fail(400, "Write what you want to do every day.")
    const streak = await addStreak(user.id, name, icon)
    return streak ? reply({ streak }) : fail(409, `You can keep ${MAX_STREAKS} streaks at once. Delete one to add another.`)
  })

export const PATCH = (req: Request) =>
  forUser(req, async (user, { id, name, icon }) => {
    if (!id || !name) return fail(400, "Write a name first.")
    return (await changeStreak(user.id, id, name, icon)) ? reply({ ok: true }) : fail(404, "That streak isn't there any more.")
  })

export const DELETE = (req: Request) =>
  forUser(req, async (user, { id }) => {
    if (id) await removeStreak(user.id, id)
    return reply({ ok: true })
  })
