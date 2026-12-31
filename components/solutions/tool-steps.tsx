// The three "how it works" steps under every tool.
export function ToolSteps({ steps }: { steps: { title: string; description: string }[] }) {
  return (
    <ol className="grid gap-x-10 border-t-2 border-foreground sm:grid-cols-3">
      {steps.map((step, i) => (
        <li key={step.title} className="flex gap-5 border-b border-foreground/20 py-5 last:border-b-0 sm:border-b-0 sm:py-7">
          <span aria-hidden className="w-7 shrink-0 font-serif text-5xl leading-[0.85] text-primary">{i + 1}</span>
          <div>
            <h2 className="font-serif text-2xl leading-tight text-foreground">{step.title}</h2>
            <p className="mt-1.5 leading-relaxed text-muted-foreground">{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
