import type { Metadata } from "next"
import { ErrorPanel } from "@/components/site/error-panel"
import { PeopleList } from "@/components/admin/people-list"
import { adminDay, AdminPage, people } from "@/components/admin/shell"
import { requireAdmin } from "@/lib/admin-auth"
import { listPeople, totals } from "@/lib/codeme/store"
import { DatabaseMissing } from "@/lib/db"

export const metadata: Metadata = { title: "codeMe | Admin", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function CodeMeAdmin() {
  await requireAdmin()
  const data = await Promise.all([totals(), listPeople()]).catch((err: unknown) => {
    console.error("ADMIN_CODEME_FAILED:", err instanceof Error ? err.message : err)
    return err instanceof DatabaseMissing ? "missing" as const : "failed" as const
  })

  if (typeof data === "string")
    return (
      <AdminPage title="codeMe">
        <ErrorPanel
          help={false}
          problem={{
            kind: "busy",
            title: data === "missing" ? "The database isn't connected" : "The list didn't load",
            detail: data === "missing" ? "codeMe needs a Neon database before people can join." : "The Neon database didn't answer. Nothing has been lost.",
            tips: data === "missing" ? ["Copy the connection string from your Neon project.", "Add it to Vercel as DATABASE_URL, then deploy again."] : ["Wait a minute, then open this page again.", "If it keeps happening, check that the Neon project is running."],
            code: "CODEME",
          }}
        />
      </AdminPage>
    )

  const [sums, rows] = data
  return (
    <AdminPage
      title={sums.people ? <><span className="text-moss">{people(sums.people)}</span> {sums.people === 1 ? "has" : "have"} joined codeMe.</> : "Nobody has joined codeMe yet."}
      note={sums.people > 0 && <p>{people(sums.active)} marked a day in the last 7 days. Together everyone keeps {sums.streaks} {sums.streaks === 1 ? "streak" : "streaks"}, with {sums.marks} {sums.marks === 1 ? "day" : "days"} marked.</p>}
    >
      {rows.length ? (
        <PeopleList rows={rows.map((r) => ({ email: r.email, name: r.name, username: r.username ?? "", joined: adminDay.format(new Date(r.joined)), seen: adminDay.format(new Date(r.seen)), streaks: r.streaks, marks: r.marks }))} />
      ) : (
        <p className="max-w-xl text-lg leading-relaxed">Share <strong className="font-semibold">kindytech.tech/solutions/codeme</strong>, and everyone who creates an account will be listed here.</p>
      )}
    </AdminPage>
  )
}
