import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { solutions } from "@/lib/solutions"
import { Heading } from "./heading"

export function Products() {
  return (
    <section id="solutions" className="py-24 sm:py-32">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Heading eyebrow="Solutions" title="Try our work" accent="yourself.">
          Free tools we built and run. No sign-up.
        </Heading>
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {solutions
            .filter((s) => s.status === "live")
            .map((s) => (
              <li key={s.slug} data-reveal>
                <Link href={s.href} className="glass spot group flex h-full items-start gap-4 rounded-3xl p-6">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-moss/30 bg-moss/10 text-moss">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-xl text-foreground">{s.title}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{s.tagline}</span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground transition-colors group-hover:text-moss" />
                </Link>
              </li>
            ))}
        </ul>
      </div>
    </section>
  )
}
