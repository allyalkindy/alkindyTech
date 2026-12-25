// Words rise one after another when the heading scrolls in (.words in globals.css).
export function Heading({ title, accent, children }: { title: string; accent: string; children?: React.ReactNode }) {
  const words = title.split(" ")
  return (
    <div data-reveal className={`words ${children ? "grid gap-5 lg:grid-cols-[1.7fr_1fr] lg:items-end lg:gap-14" : ""}`}>
      <h2 className="font-serif text-[2.75rem] leading-[1.03] tracking-[-0.015em] text-foreground sm:text-6xl lg:text-[5rem]">
        {words.map((word, i) => (
          <span key={i}>
            <span className="word inline-block" style={{ animationDelay: `${i * 0.07}s` }}>{word}</span>{" "}
          </span>
        ))}
        <span className="word inline-block" style={{ animationDelay: `${words.length * 0.07}s` }}>
          <span className="italic text-primary underline-swipe">{accent}</span>
        </span>
      </h2>
      {children && (
        <p className="word max-w-xl text-lg leading-relaxed text-muted-foreground lg:pb-2" style={{ animationDelay: `${words.length * 0.07 + 0.1}s` }}>
          {children}
        </p>
      )}
    </div>
  )
}
