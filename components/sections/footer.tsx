import { Github, Linkedin } from "lucide-react"
import Link from "next/link"

const columns = [
  {
    title: "Explore",
    links: [
      { name: "Services", href: "/services" },
      { name: "Work", href: "/work" },
      { name: "Solutions", href: "/solutions" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About", href: "/about" },
      { name: "Blog", href: "/blog" },
      { name: "Contact", href: "/contact" },
      { name: "Privacy", href: "/privacy" },
    ],
  },
  {
    title: "Talk to us",
    links: [
      { name: "WhatsApp", href: "https://wa.me/255655206601" },
      { name: "Email", href: "mailto:allymohammedsaid126@gmail.com" },
      { name: "Call", href: "tel:+255655206601" },
    ],
  },
]

const social = [
  { name: "GitHub", url: "https://github.com/allyalkindy", icon: Github },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/ally-mohammed-96a31a319", icon: Linkedin },
]

const linkClass = "inline-flex min-h-11 items-center text-foreground/80 transition-colors hover:text-moss lg:min-h-9"

export function Footer() {
  return (
    <footer className="overflow-hidden border-t border-white/10 bg-background pt-12 sm:pt-16 print:hidden">
      <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <p className="max-w-sm font-serif text-2xl leading-snug text-foreground">
              Websites, mobile apps, custom software, AI and automation, built in Tanzania for the world.
            </p>
            <ul className="mt-6 flex gap-2">
              {social.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.name}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-foreground transition-colors hover:border-moss hover:text-moss"
                  >
                    <s.icon className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-3 gap-x-4 sm:gap-x-6">
            {columns.map((c) => (
              <div key={c.title}>
                <p className="mb-2 text-sm font-semibold text-muted-foreground">{c.title}</p>
                <ul>
                  {c.links.map((l) => (
                    <li key={l.name}>
                      {l.href.startsWith("/") ? (
                        <Link href={l.href} className={linkClass}>
                          {l.name}
                        </Link>
                      ) : (
                        <a href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={linkClass}>
                          {l.name}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <p className="mt-10 text-sm text-muted-foreground sm:mt-14">© {new Date().getFullYear()} kindyTech. All rights reserved.</p>
      </div>
      {/* The name runs the full width of the page. */}
      <p aria-hidden className="wordmark -mb-[1vw] mt-4 select-none whitespace-nowrap text-center leading-[1.05] tracking-[-0.02em]">
        {Array.from("kindyTech").map((letter, i) => (
          <span key={i} className={`inline-block text-[19.8vw] ${i < 5 ? "font-serif italic text-primary" : "font-sans font-bold text-foreground"}`}>
            {letter}
          </span>
        ))}
      </p>
    </footer>
  )
}
