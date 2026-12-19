export function PageHero({
  eyebrow,
  title,
  accent,
  children,
}: {
  eyebrow: string
  title: string
  accent: string
  children: React.ReactNode
}) {
  return (
    <section className="relative pt-36 pb-10 sm:pt-48 sm:pb-16">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="hero-rise flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-moss sm:text-sm">
          <span className="h-px w-8 bg-moss" />
          {eyebrow}
        </p>
        <h1
          className="hero-rise mt-6 max-w-4xl font-serif text-[2.9rem] leading-[1.05] text-foreground sm:text-6xl lg:text-7xl"
          style={{ animationDelay: "0.1s" }}
        >
          {title} <span className="italic text-primary underline-swipe">{accent}</span>
        </h1>
        <p
          className="hero-rise mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl"
          style={{ animationDelay: "0.2s" }}
        >
          {children}
        </p>
      </div>
    </section>
  )
}
