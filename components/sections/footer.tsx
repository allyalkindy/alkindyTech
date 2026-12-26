import { ArrowUp, Github, Linkedin, Mail, MessageCircle, Phone } from "lucide-react"
import Link from "next/link"
import { DarFooter } from "@/components/site/dar-scene"

const pages = [
  { name: "Services", href: "/services" },
  { name: "Work", href: "/work" },
  { name: "Solutions", href: "/solutions" },
  { name: "Blog", href: "/blog" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
]

const reach = [
  { name: "WhatsApp", href: "https://wa.me/255655206601", icon: MessageCircle },
  { name: "Email", href: "mailto:allymohammedsaid126@gmail.com", icon: Mail },
  { name: "Call", href: "tel:+255655206601", icon: Phone },
]

const social = [
  { name: "GitHub", href: "https://github.com/allyalkindy", icon: Github },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/ally-mohammed-96a31a319", icon: Linkedin },
]

const outside = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})

const round = "flex h-12 w-12 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-moss hover:text-moss"

function Links() {
  return (
    <nav aria-label="Footer">
      <ul className="grid grid-cols-2 gap-x-4 sm:gap-x-8">
        {pages.map((p) => (
          <li key={p.href}>
            <Link href={p.href} className="dar-link flex min-h-16 items-center font-serif text-[clamp(1.75rem,8vw,3.5rem)] leading-none tracking-[-0.02em] sm:min-h-24 lg:text-[clamp(2.75rem,4.2vw,4.25rem)]">
              <span className="transition-transform duration-300">{p.name}</span>
            </Link>
          </li>
        ))}
      </ul>
      <ul className="mt-3 grid grid-cols-3 gap-2 sm:mt-4 sm:flex sm:gap-3">
        {reach.map((r) => (
          <li key={r.name}>
            <a href={r.href} {...outside(r.href)} className="dar-button flex min-h-12 items-center justify-center gap-2 rounded-full px-2 text-[15px] font-semibold sm:min-h-14 sm:px-7 sm:text-base">
              <r.icon aria-hidden className="hidden h-[1.15rem] w-[1.15rem] shrink-0 min-[430px]:block" />
              {r.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function Quay() {
  return (
    <>
      <div className="container mx-auto max-w-[84rem] px-4 pt-10 text-white sm:px-6 sm:pt-14">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md font-serif text-2xl leading-snug sm:text-[1.75rem]">
            Websites, mobile apps, custom software, AI and automation, built in Tanzania for the world.
          </p>
          <ul className="flex gap-2">
            {social.map((s) => (
              <li key={s.name}>
                <a href={s.href} {...outside(s.href)} aria-label={s.name} className={round}>
                  <s.icon aria-hidden className="h-5 w-5" />
                </a>
              </li>
            ))}
            <li className="ml-auto md:ml-4">
              <a href="#main" aria-label="Back to top" className={round}>
                <ArrowUp aria-hidden className="h-5 w-5" />
              </a>
            </li>
          </ul>
        </div>
        <div className="mt-8 flex items-center justify-between border-t border-white/20 pt-2 text-sm text-white/80">
          <p>© {new Date().getFullYear()} kindyTech</p>
          <Link href="/privacy" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
            Privacy
          </Link>
        </div>
      </div>
      {/* The name runs the full width of the page. */}
      <p aria-hidden className="wordmark select-none overflow-hidden whitespace-nowrap pb-[1.5vw] text-center leading-[1.15] tracking-[-0.02em]">
        {Array.from("kindyTech").map((letter, i) => (
          <span key={i} className={`inline-block text-[19.8vw] ${i < 5 ? "font-serif italic text-primary" : "font-sans font-bold text-foreground"}`}>
            {letter}
          </span>
        ))}
      </p>
    </>
  )
}

/** `scene={false}` on pages that already show the waterfront themselves. */
export function Footer({ scene = true }: { scene?: boolean }) {
  return (
    <footer className="print:hidden">
      {scene ? (
        <DarFooter links={<Links />} quay={<Quay />} />
      ) : (
        <div data-phase="night" className="dar dar-quay">
          <div className="dar-ink container mx-auto max-w-[84rem] px-4 pt-14 sm:px-6 sm:pt-20">
            <Links />
          </div>
          <Quay />
        </div>
      )}
    </footer>
  )
}
