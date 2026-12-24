import { Github, Linkedin, Mail } from "lucide-react"
import Link from "next/link"

const links = [
  { name: "Services", href: "/services" },
  { name: "Work", href: "/work" },
  { name: "Solutions", href: "/solutions" },
  { name: "Blog", href: "/blog" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
  { name: "Privacy", href: "/privacy" },
]

const social = [
  { name: "GitHub", url: "https://github.com/allyalkindy", icon: Github },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/ally-mohammed-96a31a319", icon: Linkedin },
  { name: "Email", url: "mailto:allymohammedsaid126@gmail.com", icon: Mail },
]

export function Footer() {
  return (
    <footer className="px-3 pb-3 pt-10 sm:px-6 sm:pb-6 print:hidden">
      <div className="glass mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] px-6 py-10 sm:px-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Websites, mobile apps, custom software, AI and automation, built in Tanzania for the world.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {links.map((l) => (
              <li key={l.name}>
                <Link href={l.href} className="inline-flex min-h-11 min-w-11 items-center justify-center py-2 text-sm font-medium text-foreground/80 hover:text-moss">
                  {l.name}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="flex gap-2">
            {social.map((s) => (
              <li key={s.name}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-foreground hover:border-moss hover:text-moss"
                >
                  <s.icon className="h-4 w-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p aria-hidden className="mt-10 select-none text-center leading-none">
          <span className="font-serif italic text-[clamp(3.5rem,15vw,12rem)] text-primary/90">kindy</span>
          <span className="font-sans font-bold tracking-tight text-[clamp(3.5rem,15vw,12rem)] text-foreground/90">Tech</span>
        </p>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} kindyTech. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
