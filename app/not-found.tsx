import type { Metadata } from "next"
import Link from "next/link"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { ErrorPanel } from "@/components/site/error-panel"

export const metadata: Metadata = { title: "Page not found" }

const places = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/solutions", label: "Free tools" },
  { href: "/blog", label: "Blog" },
]

export default function NotFound() {
  return (
    <main id="main" className="min-h-screen">
      <Navigation />
      <section className="px-4 pb-20 pt-28 sm:px-6 sm:pb-28 sm:pt-36">
        <div className="mx-auto max-w-[80rem]">
          <ErrorPanel
            page
            problem={{
              kind: "link",
              title: "There's no page here",
              detail: "The link you followed doesn't lead anywhere on this site. The page may have moved, or a letter in the address may be wrong.",
              code: "404",
            }}
          >
            <nav aria-label="Pages to try" className="flex w-full flex-wrap gap-2.5">
              {places.map((p, i) => (
                <Link
                  key={p.href}
                  href={p.href}
                  className={`inline-flex min-h-12 items-center rounded-full border-2 border-[#0A0B10] px-6 font-semibold transition-opacity hover:opacity-80 ${i === 0 ? "bg-[#0A0B10] text-white" : ""}`}
                >
                  {p.label}
                </Link>
              ))}
            </nav>
          </ErrorPanel>
        </div>
      </section>
      <Footer />
    </main>
  )
}
