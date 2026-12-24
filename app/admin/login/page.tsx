import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { LoginForm } from "@/components/admin/login-form"
import { ADMIN_COOKIE, adminConfigured, validSession } from "@/lib/admin-auth"

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function LoginPage() {
  if (validSession((await cookies()).get(ADMIN_COOKIE)?.value)) redirect("/admin/subscribers")
  return (
    <main id="main" className="flex min-h-screen items-center justify-center px-4">
      <div className="glass glass-deep w-full max-w-md rounded-[2.5rem] p-8 sm:p-10">
        <h1 className="font-serif text-4xl text-foreground">Admin</h1>
        {adminConfigured() ? <LoginForm /> : <p className="mt-4 text-muted-foreground">Admin is not set up. Add ADMIN_PASSWORD (at least 12 characters) to the server settings.</p>}
      </div>
    </main>
  )
}
