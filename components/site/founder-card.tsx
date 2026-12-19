"use client"

import Image from "next/image"
import { Github, Linkedin, Mail } from "lucide-react"

const links = [
  { name: "LinkedIn", url: "https://www.linkedin.com/in/ally-mohammed-96a31a319", icon: Linkedin },
  { name: "GitHub", url: "https://github.com/allyalkindy", icon: Github },
  { name: "Email", url: "mailto:allymohammedsaid126@gmail.com", icon: Mail },
]

export function FounderCard({ className = "" }: { className?: string }) {
  // The portrait leans towards the mouse.
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const box = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - box.left) / box.width - 0.5
    const y = (e.clientY - box.top) / box.height - 0.5
    e.currentTarget.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`
  }

  return (
    <div
      data-reveal
      className={`glass spot grid items-center gap-10 overflow-hidden rounded-[2.5rem] p-5 sm:p-8 md:grid-cols-[minmax(0,340px)_1fr] md:gap-14 ${className}`}
    >
      <div
        onPointerMove={tilt}
        onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
        className="relative mx-auto w-full max-w-[340px] transition-transform duration-200 ease-out"
      >
        {/* A light that travels around the frame. */}
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] p-[2px]">
          <span
            aria-hidden
            className="absolute -inset-1/2 animate-spin bg-[conic-gradient(from_0deg,transparent_0_55%,hsl(var(--primary))_75%,hsl(var(--moss))_95%,transparent)] motion-reduce:animate-none"
            style={{ animationDuration: "7s" }}
          />
          <div className="relative h-full w-full overflow-hidden rounded-[calc(2rem-2px)] bg-[radial-gradient(circle_at_50%_32%,hsl(var(--primary)/0.75),hsl(232_40%_14%)_55%,hsl(var(--background)))]">
            <span aria-hidden className="absolute left-1/2 top-[34%] aspect-square w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-moss/40" />
            <span aria-hidden className="absolute left-1/2 top-[34%] aspect-square w-[108%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
            {/* Served as is: a resized copy is what made the old photo soft. */}
            <Image
              src="/assets/founder.webp"
              alt="Ally M. Said, founder of kindyTech"
              fill
              unoptimized
              sizes="340px"
              className="object-cover object-bottom"
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-background to-transparent" />
          </div>
        </div>
      </div>

      <div className="relative px-1 pb-3 md:pb-0 md:pr-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-moss">The founder</p>
        <p className="mt-5 font-serif text-3xl leading-[1.2] text-foreground sm:text-[2.6rem]">
          You talk to the person who <span className="italic text-primary">builds your product</span>, so nothing gets
          lost on the way.
        </p>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-5 border-t border-white/10 pt-6">
          <div>
            <p className="font-serif text-3xl italic text-foreground">Ally M. Said</p>
            <p className="mt-1 text-sm text-muted-foreground">Founder, kindyTech</p>
          </div>
          <ul className="flex gap-2">
            {links.map((l) => (
              <li key={l.name}>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={l.name}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-foreground transition-colors hover:border-moss hover:bg-moss hover:text-moss-foreground"
                >
                  <l.icon className="h-4 w-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
