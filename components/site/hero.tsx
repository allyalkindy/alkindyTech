import Link from "next/link"
import { ArrowRight, ArrowUpRight, Move } from "lucide-react"
import { Globe } from "./globe"
import { LocalTimes } from "./local-times"

// The headline rises word by word.
const words = "Software that moves your business".split(" ")

export function Hero() {
  return (
    <section className="relative flex min-h-[100svh] select-none flex-col overflow-hidden pt-28">
      <Globe />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/90 via-background/50 to-transparent lg:bg-gradient-to-r lg:from-background lg:via-background/55 lg:to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />

      {/* Extra space below the buttons on phones is where the planet rises. */}
      <div className="pointer-events-none container relative mx-auto flex flex-1 flex-col px-4 sm:px-6 lg:px-8">
        <div className="flex max-w-3xl flex-1 flex-col justify-center pb-64 pt-6 sm:pb-80 lg:pb-10">
          <h1 className="font-serif text-[2.9rem] leading-[1.05] sm:text-6xl lg:text-[5.25rem] lg:leading-[1.02] text-foreground">
            {words.map((word, i) => (
              <span key={word}>
                <span className="hero-rise inline-block" style={{ animationDelay: `${i * 0.07}s` }}>
                  {word}
                </span>{" "}
              </span>
            ))}
            <span className="hero-rise inline-block" style={{ animationDelay: `${words.length * 0.07}s` }}>
              <span className="italic text-primary underline-swipe">forward.</span>
            </span>
          </h1>
          <p
            style={{ animationDelay: "0.55s" }}
            className="hero-rise mt-7 max-w-xl text-lg sm:text-xl leading-relaxed text-muted-foreground"
          >
            kindyTech designs and builds websites, web apps and automation services for
            organisations anywhere, from Dar es Salaam to the United States.
          </p>
          <div style={{ animationDelay: "0.65s" }} className="hero-rise pointer-events-auto mt-9 flex w-fit flex-wrap gap-3">
            <Link
              href="/#contact"
              data-magnetic
              className="group inline-flex items-center gap-2 rounded-full bg-moss py-4 pl-7 pr-6 text-base font-semibold text-moss-foreground shadow-[0_10px_40px_-8px_hsl(var(--moss)/0.55)]"
            >
              Start a project
              <ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link
              href="/#work"
              data-magnetic
              className="glass spot inline-flex items-center gap-2 rounded-full px-7 py-4 text-base font-semibold text-foreground"
            >
              See our work <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div style={{ animationDelay: "0.9s" }} className="hero-rise flex flex-wrap items-end justify-between gap-4 pb-7">
          <LocalTimes />
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Move aria-hidden className="h-3.5 w-3.5 text-moss" />
            Drag to spin the globe
            <span className="hidden text-muted-foreground/70 sm:inline">· Imagery: NASA</span>
          </p>
        </div>
      </div>
    </section>
  )
}
