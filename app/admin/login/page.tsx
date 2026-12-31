import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { LoginForm } from "@/components/admin/login-form"
import { DarStage } from "@/components/site/dar-scene"
import { Logo } from "@/components/site/logo"
import { ADMIN_COOKIE, adminConfigured, validSession } from "@/lib/admin-auth"

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function LoginPage() {
  if (validSession((await cookies()).get(ADMIN_COOKIE)?.value)) redirect("/admin/subscribers")
  return (
    <main id="main">
      <DarStage>
        <div className="container mx-auto max-w-[84rem] px-4 pb-10 pt-4 sm:px-6 sm:pt-6">
          <Logo />
          <div className="mt-10 grid gap-8 sm:mt-14 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
            <div>
              <h1 className="font-serif text-[3.2rem] leading-[1] tracking-[-0.02em] sm:text-7xl lg:text-[6.5rem]">Back office</h1>
              <p className="mt-4 max-w-md text-lg leading-relaxed sm:text-xl">See who signed up for the newsletter and download the list.</p>
            </div>
            {adminConfigured() ? (
              <LoginForm />
            ) : (
              <p className="max-w-md text-lg leading-relaxed lg:pt-5">
                Logging in is switched off. Add <strong>ADMIN_PASSWORD</strong>, at least 12 characters, to the server settings and deploy again.
              </p>
            )}
          </div>
        </div>
      </DarStage>
    </main>
  )
}
