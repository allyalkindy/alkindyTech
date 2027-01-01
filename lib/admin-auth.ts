import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { createHash, createHmac, timingSafeEqual } from "node:crypto"

// One owner, one password. Nothing is stored in a database: the password
// lives only in the ADMIN_PASSWORD environment variable, and a login is a
// signed, expiring cookie. Changing the password logs everyone out.
export const ADMIN_COOKIE = "kt_admin"
const SESSION_HOURS = 8

const password = () => process.env.ADMIN_PASSWORD || ""
export const adminConfigured = () => password().length >= 12

const sha = (v: string) => createHash("sha256").update(v).digest()
const sign = (exp: string) => createHmac("sha256", sha(password())).update(`admin-session:${exp}`).digest("base64url")

export function passwordMatches(attempt: unknown) {
  if (!adminConfigured() || typeof attempt !== "string") return false
  // Hash both sides so the comparison is constant-time whatever the length.
  return timingSafeEqual(sha(attempt), sha(password()))
}

export function newSession() {
  const exp = String(Date.now() + SESSION_HOURS * 3600_000)
  return { value: `${exp}.${sign(exp)}`, maxAge: SESSION_HOURS * 3600 }
}

export function validSession(cookie: string | undefined) {
  if (!cookie || !adminConfigured()) return false
  const [exp, sig] = cookie.split(".")
  if (!exp || !sig || !(Number(exp) > Date.now())) return false
  const good = Buffer.from(sign(exp))
  const got = Buffer.from(sig)
  return good.length === got.length && timingSafeEqual(good, got)
}

/** For every admin page: a layout alone doesn't run again on each visit. */
export async function requireAdmin() {
  if (!validSession((await cookies()).get(ADMIN_COOKIE)?.value)) redirect("/admin/login")
}
