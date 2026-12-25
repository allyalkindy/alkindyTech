import type { LucideIcon } from "lucide-react"

// The three "how it works" steps under every tool.
export function ToolSteps({ steps }: { steps: { icon: LucideIcon; title: string; description: string }[] }) {
  return (
    <ol className="grid gap-x-10 border-t-2 border-foreground/20 sm:grid-cols-3">
      {steps.map((step, i) => (
        <li key={step.title} className="flex gap-4 border-b border-foreground/20 py-5 last:border-b-0 sm:border-b-0 sm:py-7">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-moss text-moss-foreground">
            <step.icon aria-hidden className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-serif text-2xl text-foreground">
              {i + 1}. {step.title}
            </h2>
            <p className="mt-1 leading-relaxed text-muted-foreground">{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
