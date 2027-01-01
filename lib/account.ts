import { createHash, randomBytes, randomInt, scrypt as scryptCallback, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { DatabaseMissing, query, transaction } from "@/lib/db"

// Email and password accounts. Passwords are kept as scrypt hashes, and a
// login is a random token whose hash is in the database, so neither can be
// read back out of it.

export const USER_COOKIE = "kt_user"
const SESSION_DAYS = 180 // an app on the home screen should not keep asking
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 200

const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }
const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) => scryptCallback(password.normalize("NFKC"), salt, 32, COST, (err, key) => (err ? reject(err) : resolve(key))))

async function hash(password: string) {
  const salt = randomBytes(16)
  return `${salt.toString("base64url")}.${(await derive(password, salt)).toString("base64url")}`
}
async function matches(password: string, saved: string) {
  const [salt, key] = saved.split(".").map((v) => Buffer.from(v, "base64url"))
  return timingSafeEqual(await derive(password, salt), key)
}
// Checked when the address is unknown, so both cases take equally long.
const nobody = `${Buffer.alloc(16).toString("base64url")}.${Buffer.alloc(32).toString("base64url")}`

const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex")

export interface User {
  id: string
  email: string
  name: string
  /** Missing for accounts made before usernames, until they choose one. */
  username: string | null
}

/** Gives the new user's id, or which of the two is already in use. */
export async function createUser(u: { email: string; password: string; name: string; username: string }): Promise<{ id: string } | { taken: "email" | "username" }> {
  const [user] = await query<{ id: string }>("insert into users (email, password, name, username) values ($1, $2, $3, $4) on conflict do nothing returning id", [u.email, await hash(u.password), u.name, u.username])
  if (user) return user
  const same = await query("select 1 from users where email = $1", [u.email])
  return { taken: same.length ? "email" : "username" }
}

/** False when someone else has the username. */
export const updateProfile = async (id: string, name: string, username: string) =>
  (await query("update users set name = $2, username = $3 where id = $1 and not exists (select 1 from users where username = $3 and id <> $1) returning id", [id, name, username]).catch((err) => {
    if (err?.code === "23505") return [] // two people asked for it at the same moment
    throw err
  })).length > 0

/** `who` is an email address or a username; only an email has an @. */
export async function checkLogin(who: string, password: string): Promise<{ id: string } | null> {
  const [user] = await query<{ id: string; password: string }>("select id, password from users where email = $1 or username = $1", [who])
  const right = await matches(password, user?.password ?? nobody)
  return user && right ? { id: user.id } : null
}

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url")
  await query("insert into sessions (token, user_id, expires_at) values ($1, $2, now() + make_interval(days => $3))", [tokenHash(token), userId, SESSION_DAYS])
  await query("delete from sessions where user_id = $1 and expires_at < now()", [userId])
  ;(await cookies()).set(USER_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: SESSION_DAYS * 86400 })
}

export async function endSession() {
  const jar = await cookies()
  const token = jar.get(USER_COOKIE)?.value
  if (token) await query("delete from sessions where token = $1", [tokenHash(token)])
  jar.delete(USER_COOKIE)
}

export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(USER_COOKIE)?.value
  if (!token) return null
  const [user] = await query<User & { stale: boolean }>(
    "select u.id, u.email, u.name, u.username, u.seen_at < now() - interval '1 hour' as stale from sessions s join users u on u.id = s.user_id where s.token = $1 and s.expires_at > now()",
    [tokenHash(token)],
  )
  if (!user) return null
  if (user.stale) await query("update users set seen_at = now() where id = $1", [user.id])
  return { id: user.id, email: user.email, name: user.name, username: user.username }
}

// A forgotten password is replaced with a six-digit code from an email. A link
// would open the browser instead of the app on the home screen.
export async function newPasswordCode(email: string): Promise<string | null> {
  const [user] = await query<{ id: string }>("select id from users where email = $1", [email])
  if (!user) return null
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0")
  await query(
    `insert into password_codes (user_id, code, expires_at) values ($1, $2, now() + interval '15 minutes')
     on conflict (user_id) do update set code = excluded.code, tries = 0, expires_at = excluded.expires_at`,
    [user.id, await hash(code)],
  )
  return code
}

/** Five tries per code. Success logs out every other device. */
export async function redeemCode(email: string, code: string, password: string): Promise<{ id: string } | null> {
  const [row] = await query<{ id: string; code: string }>(
    `update password_codes c set tries = tries + 1 from users u
     where u.id = c.user_id and u.email = $1 and c.tries < 5 and c.expires_at > now() returning u.id, c.code`,
    [email],
  )
  if (!row || !(await matches(code, row.code))) return null
  const saved = await hash(password)
  return transaction(async (c) => {
    // Only one request can spend the code.
    const spent = await c.query("delete from password_codes where user_id = $1 and code = $2", [row.id, row.code])
    if (!spent.rowCount) return null
    await c.query("update users set password = $2 where id = $1", [row.id, saved])
    await c.query("delete from sessions where user_id = $1", [row.id])
    return { id: row.id }
  })
}

export const deleteUser = (id: string) => query("delete from users where id = $1", [id])

// ---- Shared by the API routes ----------------------------------------------

/** `field` names the input the message belongs to. */
export const fail = (status: number, error: string, field?: string) => NextResponse.json({ error, field }, { status, headers: { "Cache-Control": "no-store" } })

/** Other websites can't send requests on a visitor's behalf. */
function foreign(req: Request) {
  const origin = req.headers.get("origin")
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host")
  try {
    return req.method !== "GET" && (!origin || new URL(origin).host !== host)
  } catch {
    return true
  }
}

/** Runs a route and turns anything unexpected into a plain message. */
export async function answer(req: Request, work: () => Promise<Response>): Promise<Response> {
  if (foreign(req)) return fail(403, "This request didn't come from our website.")
  try {
    return await work()
  } catch (err) {
    if (err instanceof DatabaseMissing) return fail(503, "Accounts aren't switched on yet. Please come back soon.")
    console.error("ACCOUNT_API_FAILED:", err instanceof Error ? `${(err as { code?: string }).code ?? ""} ${err.message}`.trim() : err)
    return fail(503, "Our server is having trouble. Wait a minute and try again.")
  }
}
