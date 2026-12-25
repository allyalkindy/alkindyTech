import Image from "next/image"
import { Github, Linkedin, Mail } from "lucide-react"

const links = [
  { name: "LinkedIn", url: "https://www.linkedin.com/in/ally-mohammed-96a31a319", icon: Linkedin },
  { name: "GitHub", url: "https://github.com/allyalkindy", icon: Github },
  { name: "Email", url: "mailto:allymohammedsaid126@gmail.com", icon: Mail },
]

// Sits at the very bottom of a coloured sheet, so the portrait stands on its edge.
export function FounderCard({ className = "" }: { className?: string }) {
  return (
    <div className={`grid items-end gap-8 md:grid-cols-[1.35fr_1fr] md:gap-10 ${className}`}>
      <div className="md:pb-20 lg:pb-28">
        <p className="font-serif text-[2.4rem] leading-[1.06] tracking-[-0.015em] text-foreground sm:text-5xl lg:text-[4.1rem]">
          You talk to the person who <span className="italic underline-swipe">builds your product</span>, so nothing gets
          lost on the way.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
          <div>
            <p className="font-serif text-3xl italic text-foreground">Ally M. Said</p>
            <p className="mt-0.5 text-muted-foreground">Founder, kindyTech</p>
          </div>
          <ul className="flex gap-2">
            {links.map((l) => (
              <li key={l.name}>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={l.name}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-foreground text-white transition-colors hover:bg-moss hover:text-moss-foreground"
                >
                  <l.icon className="h-5 w-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="relative mx-auto aspect-[4/5] w-full max-w-[21rem] md:max-w-none">
        <span aria-hidden className="absolute inset-x-0 bottom-0 top-[12%] rounded-t-full bg-moss" />
        {/* Served as is: a resized copy is what made the old photo soft. */}
        <Image src="/assets/founder.webp" alt="Ally M. Said, founder of kindyTech" fill unoptimized sizes="440px" className="object-contain object-bottom" />
      </div>
    </div>
  )
}
