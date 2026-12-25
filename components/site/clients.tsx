import { projects } from "@/lib/projects"

// Each name is set like its own wordmark, the way client logo walls look.
const wordmarks: Record<string, string> = {
  TANFWA: "font-sans font-extrabold tracking-[0.14em]",
  "Evergreen Dignity Care": "font-serif italic",
  MIAMIA: "font-sans font-black italic tracking-tight",
  Zadaawa: "font-serif font-semibold",
  "Binary Flow": "font-sans font-medium tracking-tight",
}

export function Clients() {
  // The second half repeats the first, so the loop has no seam.
  const half = [...projects, ...projects]
  const track = [...half, ...half]

  return (
    <section aria-label="Organisations we have built for" className="lime relative overflow-hidden bg-background py-6 text-foreground sm:py-8">
      <ul aria-hidden data-rush className="flex w-max animate-marquee items-center" style={{ animationDuration: "60s" }}>
        {track.map((p, i) => (
          <li key={i}>
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={-1}
              className={`block whitespace-nowrap px-8 text-3xl underline-offset-8 hover:underline sm:px-12 sm:text-[2.6rem] ${wordmarks[p.title] ?? "font-serif"}`}
            >
              {p.title}
            </a>
          </li>
        ))}
      </ul>
      <ul className="sr-only">
        {projects.map((p) => (
          <li key={p.title}>
            <a href={p.url}>{p.title}</a>
          </li>
        ))}
      </ul>
    </section>
  )
}
