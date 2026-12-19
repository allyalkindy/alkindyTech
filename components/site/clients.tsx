import { projects } from "@/lib/projects"

export function Clients() {
  const names = projects.map((p) => p.title)
  const track = [...names, ...names, ...names, ...names]

  return (
    <section aria-label="Organisations we have built for" className="relative px-3 sm:px-6">
      <div className="glass mx-auto max-w-7xl overflow-hidden rounded-3xl py-5">
        <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
          Built for
        </p>
        <ul aria-hidden className="flex w-max animate-marquee items-center">
          {track.map((name, i) => (
            <li key={i} className="flex items-center whitespace-nowrap">
              <span className="mx-8 font-serif text-2xl italic text-foreground/85">{name}</span>
              <span className="h-2 w-2 rotate-45 bg-moss" />
            </li>
          ))}
        </ul>
        <p className="sr-only">{names.join(", ")}</p>
      </div>
    </section>
  )
}
