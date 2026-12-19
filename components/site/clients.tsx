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
    <section aria-label="Organisations we have built for" className="relative border-y border-white/10 bg-white/[0.02]">
      <div className="overflow-hidden py-9 sm:py-12 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <ul
          aria-hidden
          className="group flex w-max animate-marquee items-center"
          style={{ animationDuration: "60s" }}
        >
          {track.map((p, i) => (
            <li key={i}>
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={-1}
                className={`block whitespace-nowrap px-9 text-3xl text-moss transition-[opacity,color,text-shadow] duration-300 group-hover:opacity-35 hover:!opacity-100 hover:text-white hover:[text-shadow:0_0_28px_hsl(var(--moss))] sm:px-14 sm:text-[2.6rem] ${wordmarks[p.title] ?? "font-serif"}`}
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
      </div>
    </section>
  )
}
