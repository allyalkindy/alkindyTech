import { query } from "@/lib/db"
import { MAX_STREAKS, type Streak } from "./days"

// Everything here takes the user's id and checks it in the same query, so one
// person can never read or change another's streaks.

export const listStreaks = (userId: string) =>
  query<Streak & { [key: string]: unknown }>(
    `select h.id, h.name, h.icon, coalesce(array_agg(d.day::text order by d.day) filter (where d.day is not null), '{}') as days
     from habits h left join habit_days d on d.habit_id = h.id
     where h.user_id = $1 group by h.id order by h.created_at`,
    [userId],
  )

export async function addStreak(userId: string, name: string, icon: string): Promise<Streak | null> {
  const [row] = await query<Omit<Streak, "days">>(
    "insert into habits (user_id, name, icon) select $1, $2, $4 where (select count(*) from habits where user_id = $1) < $3 returning id, name, icon",
    [userId, name, MAX_STREAKS, icon],
  )
  return row ? { ...row, days: [] } : null
}

export const changeStreak = async (userId: string, id: string, name: string, icon: string) =>
  (await query("update habits set name = $3, icon = $4 where id = $2 and user_id = $1 returning id", [userId, id, name, icon])).length > 0

export const removeStreak = (userId: string, id: string) => query("delete from habits where id = $2 and user_id = $1", [userId, id])

export interface Change {
  id: string
  day: string
  done: boolean
}

export async function saveDays(userId: string, changes: Change[]) {
  const mine = "from unnest($2::uuid[], $3::date[]) as c(id, day) join habits h on h.id = c.id and h.user_id = $1"
  const split = (done: boolean) => {
    const some = changes.filter((c) => c.done === done)
    return [userId, some.map((c) => c.id), some.map((c) => c.day)]
  }
  if (changes.some((c) => c.done)) await query(`insert into habit_days (habit_id, day) select h.id, c.day ${mine} on conflict do nothing`, split(true))
  if (changes.some((c) => !c.done)) await query(`delete from habit_days d using (select h.id, c.day ${mine}) x where d.habit_id = x.id and d.day = x.day`, split(false))
}

/**
 * Only today can be changed. `at` is when the person pressed the button: a mark
 * made without internet may reach us later, but never for an earlier day.
 */
export function pressedThatDay(day: string, at: unknown, zone: string) {
  const now = Date.now()
  if (typeof at !== "number" || at > now + 10 * 60_000 || at < now - 14 * 86_400_000) return false
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at) === day
  } catch {
    return false // not a real time zone
  }
}

// ---- Admin -----------------------------------------------------------------
// Counts only. What people track is their own business, so names never appear.

export interface PersonRow {
  [key: string]: unknown
  email: string
  name: string
  username: string | null
  joined: string
  seen: string
  streaks: number
  marks: number
}

export const listPeople = () =>
  query<PersonRow>(
    `select u.email, u.name, u.username, u.created_at::text as joined, u.seen_at::text as seen, count(distinct h.id)::int as streaks, count(d.day)::int as marks
     from users u left join habits h on h.user_id = u.id left join habit_days d on d.habit_id = h.id
     group by u.id order by u.created_at desc`,
  )

export async function totals() {
  const [row] = await query<{ people: number; active: number; streaks: number; marks: number }>(
    `select (select count(*) from users)::int as people,
      (select count(distinct h.user_id) from habit_days d join habits h on h.id = d.habit_id where d.marked_at > now() - interval '7 days')::int as active,
      (select count(*) from habits)::int as streaks,
      (select count(*) from habit_days)::int as marks`,
  )
  return row
}
