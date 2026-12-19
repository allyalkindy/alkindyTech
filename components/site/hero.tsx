import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { projects } from "@/lib/projects"

export function Hero() {
  const latest = projects[1]

  return (
    <section className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden pt-28 pb-16">
      <div data-parallax="14" className="absolute inset-0">
        <Image
          src="/assets/art/globe.jpg"
          alt="Earth at night with lines of light connecting Africa, Europe and North America"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[68%_50%] lg:object-center"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/75 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-background to-transparent" />

      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="hero-rise glass inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] sm:tracking-[0.18em] text-foreground">
            <span className="h-2 w-2 rounded-full bg-moss shadow-[0_0_12px_2px_hsl(var(--moss)/0.8)]" />
            Software company · Working worldwide
          </p>
          <h1
            style={{ animationDelay: "0.1s" }}
            className="hero-rise mt-7 font-serif text-[2.9rem] leading-[1.05] sm:text-6xl lg:text-[5.25rem] lg:leading-[1.02] text-foreground"
          >
            Software that moves your business{" "}
            <span className="italic text-primary underline-swipe">forward.</span>
          </h1>
          <p
            style={{ animationDelay: "0.2s" }}
            className="hero-rise mt-7 max-w-xl text-lg sm:text-xl leading-relaxed text-muted-foreground"
          >
            kindyTech designs and builds websites, web apps and automation services for
            organisations anywhere, from Dar es Salaam to the United States.
          </p>
          <div style={{ animationDelay: "0.3s" }} className="hero-rise mt-9 flex flex-wrap gap-3">
            <Link
              href="/#contact"
              className="group inline-flex items-center gap-2 rounded-full bg-moss py-4 pl-7 pr-6 text-base font-semibold text-moss-foreground shadow-[0_10px_40px_-8px_hsl(var(--moss)/0.55)] transition-transform hover:-translate-y-0.5"
            >
              Start a project
              <ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link
              href="/#work"
              className="glass spot inline-flex items-center gap-2 rounded-full px-7 py-4 text-base font-semibold text-foreground"
            >
              See our work <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <a
          href={latest.url}
          target="_blank"
          rel="noopener noreferrer"
          style={{ animationDelay: "0.5s" }}
          className="hero-rise glass spot mt-12 flex w-fit max-w-full items-center gap-4 rounded-2xl p-3 pr-5 lg:absolute lg:bottom-0 lg:right-8 lg:mt-0"
        >
          <Image src={latest.image} alt="" width={96} height={52} className="h-14 w-24 rounded-xl object-cover object-left" />
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-widest text-moss">Recent launch</span>
            <span className="block truncate font-serif text-base text-foreground">{latest.title}</span>
            <span className="block text-xs text-muted-foreground">{latest.place}</span>
          </span>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </a>
      </div>
    </section>
  )
}
