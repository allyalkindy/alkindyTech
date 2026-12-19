export function Heading({
  eyebrow,
  title,
  accent,
  children,
}: {
  eyebrow: string
  title: string
  accent: string
  children?: React.ReactNode
}) {
  return (
    <div data-reveal className="max-w-3xl">
      <p className="flex items-center gap-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-moss">
        <span className="h-px w-8 bg-moss" />
        {eyebrow}
      </p>
      <h2 className="mt-5 font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.08] text-foreground">
        {title} <span className="italic text-primary underline-swipe">{accent}</span>
      </h2>
      {children && <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{children}</p>}
    </div>
  )
}
