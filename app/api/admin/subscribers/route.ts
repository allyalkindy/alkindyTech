import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { ADMIN_COOKIE, validSession } from "@/lib/admin-auth"
import { listSubscribers } from "@/lib/newsletter"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// A spreadsheet opens "=..." as a formula, so neutralise those cells.
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`

export async function GET() {
  if (!validSession((await cookies()).get(ADMIN_COOKIE)?.value)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const rows = await listSubscribers()
  const csv = ["email,status,date", ...rows.map((r) => [r.email, r.status, r.at].map(cell).join(","))].join("\n")
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="subscribers.csv"', "Cache-Control": "no-store" } })
}
