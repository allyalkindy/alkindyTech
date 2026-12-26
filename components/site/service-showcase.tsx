import { projects } from "@/lib/projects"
import type { ServiceShowcase } from "@/lib/services-data"
import { solutions } from "@/lib/solutions"
import Link from "next/link"

const link = "font-semibold text-foreground underline decoration-2 underline-offset-[6px] hover:decoration-moss"

// Proof under each service: live client sites, our own tool, or plain examples.
export function Showcase({ showcase }: { showcase: ServiceShowcase }) {
  if (showcase.type === "projects") {
    const live = projects.filter((p) => showcase.titles.includes(p.title))
    return (
      <p>
        See it live:{" "}
        {live.map((p, i) => (
          <span key={p.title}>
            {i > 0 && " and "}
            <a href={p.url} target="_blank" rel="noopener noreferrer" className={link}>
              {p.title}
            </a>
          </span>
        ))}
        .
      </p>
    )
  }
  if (showcase.type === "tool") {
    const tool = solutions.find((s) => s.slug === showcase.slug)
    return tool ? (
      <p>
        We built one you can try:{" "}
        <Link href={tool.href} className={link}>
          {tool.title}
        </Link>
        .
      </p>
    ) : null
  }
  if (showcase.type === "flow") return <p>For example: {showcase.steps.map((s) => s.toLowerCase()).join(", ")}.</p>
  return <p>For example: {showcase.items.map((s) => s[0].toLowerCase() + s.slice(1)).join("; ")}.</p>
}
