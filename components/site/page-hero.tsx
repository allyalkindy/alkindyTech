export function PageHero({
  title,
  accent,
  children,
  art,
}: {
  title: string
  accent: string
  children: React.ReactNode
  /** Optional picture beside the title on large screens, below it on phones. */
  art?: React.ReactNode
}) {
  return (
    <section className="relative pb-12 pt-28 sm:pb-16 sm:pt-40">
      <div className={`container mx-auto max-w-[84rem] px-4 sm:px-6 ${art ? "grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-6" : ""}`}>
        <div>
          <h1 className={`hero-rise font-serif text-[3.2rem] leading-[1] tracking-[-0.02em] text-foreground sm:text-7xl ${art ? "lg:text-[5.5rem]" : "max-w-[9em] sm:!text-[clamp(4.5rem,10.5vw,10rem)] sm:!leading-[0.94]"}`}>
            {title} <span className="italic text-primary underline-swipe">{accent}</span>
          </h1>
          <p className="hero-rise mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl" style={{ animationDelay: "0.12s" }}>
            {children}
          </p>
        </div>
        {art}
      </div>
    </section>
  )
}
