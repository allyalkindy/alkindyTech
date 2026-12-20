import type { Metadata } from "next"
import Link from "next/link"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <main id="main" className="min-h-screen">
      <Navigation />
      <section className="flex min-h-[70svh] flex-col items-center justify-center px-4 pt-28 text-center">
        <p className="font-serif text-7xl italic text-primary">404</p>
        <h1 className="mt-4 font-serif text-4xl text-foreground">We couldn&apos;t find that page.</h1>
        <p className="mt-4 text-muted-foreground">The link may be old, or the address mistyped.</p>
        <Link href="/" className="mt-8 rounded-full bg-moss px-7 py-4 font-semibold text-moss-foreground">
          Back to the home page
        </Link>
      </section>
      <Footer />
    </main>
  )
}
