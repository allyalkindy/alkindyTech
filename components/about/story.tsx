"use client"

import { useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import {
  ArrowRight,
  LifeBuoy,
  MessagesSquare,
  PenTool,
  Activity,
} from "lucide-react"
import { FounderCard } from "@/components/site/founder-card"
import { DarScene } from "@/components/site/dar-scene"
import { Heading } from "@/components/site/heading"
import { projects } from "@/lib/projects"

gsap.registerPlugin(useGSAP, ScrollTrigger)

const manifesto =
  "Good software should feel simple. It should load fast, look like you and nobody else, and keep working long after launch day. So we listen first, design for your audience, and build what moves your business forward."

const principles = [
  { icon: PenTool, title: "No templates", text: "Every look is made for the brand it belongs to." },
  { icon: MessagesSquare, title: "Talk to the builder", text: "No chain of account managers between you and the work." },
  { icon: Activity, title: "Progress you can see", text: "Regular check-ins while it is being built." },
  { icon: LifeBuoy, title: "We stay after launch", text: "Putting it live is the start. We help keep it running." },
]

const steps = [
  { title: "Discover", text: "We agree on goals, audience and what success looks like." },
  { title: "Design", text: "A look made for your brand, shaped around the people who will use it." },
  { title: "Build", text: "Regular check-ins, so you see progress as it happens." },
  { title: "Launch", text: "We put it live and stay to keep it running." },
]

export function AboutStory() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // The manifesto lights up word by word as you scroll through it.
        gsap.fromTo(
          "[data-word]",
          { opacity: 0.35 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: { trigger: "[data-manifesto]", start: "top 80%", end: "bottom 50%", scrub: true },
          },
        )
        gsap.fromTo(
          "[data-line]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: "[data-steps]", start: "top 70%", end: "bottom 60%", scrub: true },
          },
        )
      })
    },
    { scope: root },
  )

  return (
    <div ref={root}>
      <section className="relative pb-6 pt-28 sm:pt-40">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <h1 className="hero-rise max-w-[9.5em] font-serif text-[3.4rem] leading-[0.96] tracking-[-0.03em] text-foreground sm:text-[clamp(4.5rem,9.6vw,9rem)]">
            A software company that stays <span className="italic text-primary underline-swipe">close.</span>
          </h1>
          <p className="hero-rise mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl" style={{ animationDelay: "0.12s" }}>
            We are based in Dar es Salaam, Tanzania, and work with organisations from East Africa to the United States.
          </p>
        </div>
        <div className="mt-10 px-3 sm:mt-16 sm:px-6">
          <DarScene className="min-h-[36rem] rounded-[2rem] sm:min-h-[min(46rem,85svh)] sm:rounded-[3.25rem]" />
        </div>
      </section>

      <section className="sheet lime section-y mt-6">
        <p
          data-manifesto
          className="container mx-auto max-w-[84rem] px-4 font-serif text-[2.1rem] leading-[1.12] tracking-[-0.015em] text-foreground sm:px-6 sm:text-6xl lg:text-[4.9rem] lg:leading-[1.05]"
        >
          {manifesto.split(" ").map((word, i) => (
            <span key={i}>
              <span data-word>{word}</span>{" "}
            </span>
          ))}
        </p>
      </section>

      <section className="sheet paper section-y mt-3">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <Heading title="Four promises to" accent="you." />
          <ul className="mt-10 grid gap-x-16 sm:mt-14 md:grid-cols-2">
            {principles.map((p) => (
              <li key={p.title} data-reveal className="flex gap-5 border-t-2 border-foreground py-8 sm:gap-7 sm:py-10">
                <p.icon aria-hidden className="mt-1 h-9 w-9 shrink-0 text-foreground" />
                <div>
                  <h3 className="font-serif text-3xl leading-tight text-foreground sm:text-4xl">{p.title}</h3>
                  <p className="mt-2 max-w-md text-lg leading-relaxed text-muted-foreground">{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-y">
        <div className="container mx-auto grid max-w-[84rem] gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <div className="lg:sticky lg:top-32 lg:self-start">
          <Heading title="From first call to" accent="launch." />
          </div>
          <ol data-steps className="relative space-y-10 pl-16 sm:space-y-14 sm:pl-24">
            <span aria-hidden className="absolute bottom-0 left-5 top-0 w-px bg-white/10 sm:left-8" />
            <span
              data-line
              aria-hidden
              className="absolute bottom-0 left-5 top-0 w-0.5 -translate-x-px origin-top bg-moss shadow-[0_0_16px_hsl(var(--moss))] sm:left-8"
            />
            {steps.map((step, i) => (
              <li key={step.title} className="relative">
                <span className="absolute -left-16 top-0 flex h-10 w-10 items-center justify-center rounded-full bg-moss font-serif italic text-moss-foreground sm:-left-[5.5rem] sm:h-12 sm:w-12">
                  {i + 1}
                </span>
                <div data-reveal className="sm:pt-1.5">
                  <h3 className="font-serif text-3xl leading-tight text-foreground sm:text-4xl">{step.title}</h3>
                  <p className="mt-2 max-w-md text-lg leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-y overflow-hidden">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <Heading title="Built for real" accent="organisations." />
        </div>
        <div className="mt-12 -rotate-2 space-y-5">
          {[false, true].map((reverse) => (
            <div key={String(reverse)} aria-hidden={reverse} className="flex w-max animate-marquee" style={{ animationDirection: reverse ? "reverse" : "normal", animationDuration: "55s" }}>
              {/* Doubled so the loop has no seam. */}
              {[...projects, ...projects].map((p, i) => (
                <div
                  key={i}
                  className="relative mr-5 aspect-[36/19] w-72 shrink-0 overflow-hidden rounded-2xl border border-white/15 sm:w-[26rem]"
                >
                  <Image src={p.image.src} alt={i < projects.length ? `${p.title} website` : ""} fill sizes="420px" className="object-cover object-top" />
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="container mx-auto mt-14 max-w-[84rem] px-4 sm:px-6">
          <Link
            href="/work"
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-foreground/30 px-7 py-3.5 font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background"
          >
            See our work <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="sheet indigo overflow-hidden pt-[clamp(4rem,8vw,7rem)]">
        <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
          <FounderCard />
        </div>
      </section>
    </div>
  )
}
