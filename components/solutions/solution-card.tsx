import { Morph } from "@/components/site/morph"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { Solution } from "@/lib/solutions"
import { toolColour } from "@/components/site/scenes"

export function SolutionCard({ solution, visual }: { solution: Solution; visual: React.ReactNode }) {
  return (
    <Link href={solution.href} className="group block">
      <Morph name={`tool-${solution.slug}`}>
      <span className="block overflow-hidden rounded-[2rem] p-6 sm:p-9" style={{ background: toolColour[solution.slug] }}>
        <span className="block aspect-[16/9] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-[1.05]">{visual}</span>
      </span>
      </Morph>
      <h2 className="mt-5 flex items-start justify-between gap-4 font-serif text-3xl leading-tight text-foreground sm:text-4xl">
        {solution.title}
        <ArrowUpRight aria-hidden className="mt-1.5 h-7 w-7 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
      </h2>
      <p className="mt-2 text-lg font-semibold text-foreground">{solution.tagline}</p>
      <p className="mt-2 max-w-xl leading-relaxed text-muted-foreground">{solution.description}</p>
    </Link>
  )
}
