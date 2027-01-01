// What the app knows, kept on the phone as well as on the server. A mark shows
// at once, is written down here, and is sent when there is a connection.

import { useSyncExternalStore } from "react"
import { localToday, type Streak } from "@/lib/codeme/days"

type Pending = Record<string, { done: boolean; n: number; at: number }> // "streak id|day"
interface State {
  status: "loading" | "out" | "ready"
  email: string
  name: string
  username: string
  streaks: Streak[]
  pending: Pending
  selected: string
  /** Marks are waiting because the last try to send them failed. */
  waiting: boolean
  /** The server turned marks down, which means this device has the wrong date. */
  refused: boolean
  today: string
}

const KEY = "codeme:v1"
const first: State = { status: "loading", email: "", name: "", username: "", streaks: [], pending: {}, selected: "", waiting: false, refused: false, today: "" }
let state = first
let counter = 0
let queue: Promise<unknown> = Promise.resolve()
const listeners = new Set<() => void>()

function set(next: Partial<State>) {
  state = { ...state, ...next }
  try {
    const { email, name, username, streaks, pending, selected } = state
    if (state.status === "ready") localStorage.setItem(KEY, JSON.stringify({ email, name, username, streaks, pending, selected }))
  } catch {
    // Private mode or a full phone: the server copy is still right.
  }
  listeners.forEach((l) => l())
}

export class ApiError extends Error {
  constructor(message: string, readonly status: number, /** The input it belongs to. */ readonly field?: string) {
    super(message)
  }
}

export async function api<T = { ok: true }>(method: string, path: string, body?: object): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api/${path}`, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body && JSON.stringify(body), signal: AbortSignal.timeout(20_000) })
  } catch {
    throw new ApiError("No connection. Check your internet and try again.", 0)
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(data.error || "Our server is having trouble. Wait a minute and try again.", res.status, data.field)
  return data
}

/** One request at a time, so an old answer can never undo a newer mark. */
const inTurn = <T,>(work: () => Promise<T>) => {
  const run = queue.then(work)
  queue = run.catch(() => {})
  return run
}

const withDay = (days: string[], day: string, done: boolean) => (done ? (days.includes(day) ? days : [...days, day]) : days.filter((d) => d !== day))

async function sendPending() {
  const sent = Object.entries(state.pending).slice(0, 500)
  if (!sent.length) return
  const changes = sent.map(([key, v]) => ({ id: key.split("|")[0], day: key.split("|")[1], done: v.done, at: v.at }))
  const { refused } = await api<{ refused: string[] }>("PUT", "codeme/days", { changes, zone: Intl.DateTimeFormat().resolvedOptions().timeZone })
  const saved = changes.filter((c) => !refused.includes(`${c.id}|${c.day}`))
  const pending = { ...state.pending }
  for (const [key, v] of sent) if (pending[key]?.n === v.n) delete pending[key]
  const streaks = state.streaks.map((s) => saved.filter((c) => c.id === s.id).reduce((acc, c) => ({ ...acc, days: withDay(acc.days, c.day, c.done) }), s))
  set({ streaks, pending, waiting: false, refused: refused.length > 0 })
}

function signedOut() {
  // Unsent marks stay on the phone until the same person logs in again.
  set({ status: "out" })
}

function problem(err: unknown) {
  if (err instanceof ApiError && err.status === 401) signedOut()
  else set({ waiting: Object.keys(state.pending).length > 0 })
}

/** Sends what is waiting, then reads the latest from the server. */
export const refresh = () =>
  inTurn(async () => {
    try {
      const data = await api<{ email: string; name: string; username: string; streaks: Streak[] }>("GET", "codeme")
      const same = data.email === state.email
      set({ status: "ready", email: data.email, name: data.name, username: data.username, streaks: data.streaks, pending: same ? state.pending : {}, selected: same ? state.selected : "" })
      await sendPending()
    } catch (err) {
      problem(err)
    }
  })

/** Marks today, or takes the mark back. Other days can't be changed. True when it changed something. */
export function mark(id: string, done: boolean) {
  const day = localToday()
  // Midnight passed with the app open: show the new day instead of marking it by surprise.
  if (day !== state.today) {
    set({ today: day })
    return false
  }
  set({ pending: { ...state.pending, [`${id}|${day}`]: { done, n: ++counter, at: Date.now() } } })
  void inTurn(() => sendPending().catch(problem))
  return true
}

export const select = (id: string) => set({ selected: id })

export const create = (name: string, icon?: string) =>
  inTurn(async () => {
    const { streak } = await api<{ streak: Streak }>("POST", "codeme", { name, icon })
    set({ streaks: [...state.streaks, streak], selected: streak.id })
  })

export const change = (id: string, name: string, icon: string) =>
  inTurn(async () => {
    await api("PATCH", "codeme", { id, name, icon })
    set({ streaks: state.streaks.map((s) => (s.id === id ? { ...s, name, icon } : s)) })
  })

export const remove = (id: string) =>
  inTurn(async () => {
    await api("DELETE", "codeme", { id })
    const pending = Object.fromEntries(Object.entries(state.pending).filter(([key]) => !key.startsWith(id)))
    set({ streaks: state.streaks.filter((s) => s.id !== id), pending, selected: "" })
  })

export const saveProfile = (name: string, username: string) =>
  inTurn(async () => set(await api<{ name: string; username: string }>("POST", "account/profile", { name, username })))

/** Log out, or delete the account when a password is given. */
export const leave = (password?: string) =>
  inTurn(async () => {
    if (password === undefined) await sendPending()
    await api("POST", `account/${password === undefined ? "logout" : "delete"}`, { password })
    try {
      localStorage.removeItem(KEY)
    } catch {}
    set({ ...first, status: "out", today: state.today })
  })

/** Called once by the app. Opens with what the phone remembers. */
export function start() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null")
    if (saved?.email && Array.isArray(saved.streaks)) state = { ...state, ...saved, status: "ready" }
  } catch {}
  // Nothing kept here means nobody is logged in, so the first screen shows at once.
  // If a login is still good after all, the answer from the server opens the app.
  if (state.status === "loading") state = { ...state, status: "out" }
  set({ today: localToday() })
  void refresh()

  const tick = () => {
    if (localToday() !== state.today) set({ today: localToday() })
    if (state.waiting && navigator.onLine) void refresh()
  }
  const back = () => {
    tick()
    if (document.visibilityState === "visible" && state.status !== "out") void refresh()
  }
  const timer = setInterval(tick, 30_000)
  window.addEventListener("online", back)
  document.addEventListener("visibilitychange", back)
  return () => {
    clearInterval(timer)
    window.removeEventListener("online", back)
    document.removeEventListener("visibilitychange", back)
  }
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => void listeners.delete(l)
}

export const useCodeMe = () => useSyncExternalStore(subscribe, () => state, () => first)

/** The server's days with the marks still on their way laid over them. */
export function daysOf(s: Streak, pending: Pending) {
  const days = new Set(s.days)
  for (const [key, v] of Object.entries(pending)) {
    const [id, day] = key.split("|")
    if (id !== s.id) continue
    if (v.done) days.add(day)
    else days.delete(day)
  }
  return days
}
