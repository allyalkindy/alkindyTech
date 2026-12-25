import Link from "next/link"
import { Cormorant_Garamond } from "next/font/google"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Globe } from "./globe"
import { TypedWord } from "./typed-word"

const fancy = Cormorant_Garamond({ subsets: ["latin"], weight: "600", style: "italic" })

// The headline rises word by word.
const words = "Software that moves your business".split(" ")

export function Hero() {
  return (
    // The extra height is the flight: the first screen stays put while the
    // camera drops from space to Dar es Salaam (see globe.tsx).
    <section className="relative motion-safe:h-[165svh] lg:motion-safe:h-[200svh]">
      <div className="hero-stage sticky top-0 flex h-[100svh] min-h-[38rem] select-none flex-col overflow-hidden pt-28">
        <Globe />
        <div className="hero-copy pointer-events-none absolute inset-0 bg-gradient-to-b from-background/90 via-background/50 to-transparent lg:bg-gradient-to-r lg:from-background lg:via-background/55 lg:to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />

        {/* Extra space below the buttons on phones is where the planet rises. */}
        <div className="hero-copy pointer-events-none container relative mx-auto flex max-w-[84rem] flex-1 flex-col px-4 sm:px-6">
          <div className="flex flex-1 flex-col justify-center pb-64 pt-6 sm:pb-80 lg:pb-10">
            <h1 className="max-w-[9.6em] font-serif text-[clamp(2.7rem,13.6vw,6rem)] leading-[0.98] tracking-[-0.03em] lg:text-[min(9vw,16.5svh,8.4rem)] lg:leading-[0.94] text-foreground">
              {words.map((word, i) => (
                <span key={word}>
                  <span className="hero-rise inline-block" style={{ animationDelay: `${i * 0.07}s` }}>
                    {word}
                  </span>{" "}
                </span>
              ))}
              <span className="hero-rise inline-block" style={{ animationDelay: `${words.length * 0.07}s` }}>
                <TypedWord />
              </span>
            </h1>
            <p
              style={{ animationDelay: "0.55s" }}
              className={`${fancy.className} hero-rise mt-7 max-w-xl text-[1.6rem] leading-[1.22] text-foreground sm:text-[2.1rem]`}
            >
              We craft <span className="text-primary">websites, apps</span>, software and{" "}
              <span className="text-primary">AI automation</span> for organisations anywhere.
            </p>
            <div style={{ animationDelay: "0.9s" }} className="hero-rise pointer-events-auto mt-9 flex flex-wrap gap-2.5 sm:gap-3">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 rounded-full bg-moss whitespace-nowrap py-3.5 pl-5 pr-4 text-[15px] font-semibold text-moss-foreground shadow-[0_10px_40px_-8px_hsl(var(--moss)/0.55)] sm:py-4 sm:pl-7 sm:pr-6 sm:text-base"
              >
                Start a project
                <ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link
                href="/work"
                className="glass spot inline-flex items-center gap-2 whitespace-nowrap rounded-full px-5 py-3.5 text-[15px] font-semibold text-foreground sm:px-7 sm:py-4 sm:text-base"
              >
                See our work <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

        </div>

        <p className="hero-landing pointer-events-none absolute inset-x-0 bottom-[12svh] px-4 text-center font-serif text-[2.7rem] leading-[1.02] tracking-[-0.02em] text-foreground sm:text-7xl lg:text-[6.5rem]">
          Built in <span className="whitespace-nowrap">Dar es Salaam,</span> <span className="block italic text-primary">for the world.</span>
        </p>
      </div>
    </section>
  )
}
