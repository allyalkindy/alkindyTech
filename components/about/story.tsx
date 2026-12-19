"use client"

import { useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import {
  ArrowRight,
  Globe,
  LayoutDashboard,
  LifeBuoy,
  MessagesSquare,
  PenTool,
  Activity,
  Workflow,
} from "lucide-react"
import { FounderCard } from "@/components/site/founder-card"
import { Heading } from "@/components/site/heading"
import { projects } from "@/lib/projects"

gsap.registerPlugin(useGSAP, ScrollTrigger)

const manifesto =
  "Good software should feel simple. It should load fast, look like you and nobody else, and keep working long after launch day. So we listen first, design for your audience, and build what moves your business forward."

const principles = [
  { icon: PenTool, title: "No templates", text: "Every look is made for the brand it belongs to.", wide: true },
  { icon: MessagesSquare, title: "Talk to the builder", text: "No chain of account managers between you and the work." },
  { icon: Activity, title: "Progress you can see", text: "Regular check-ins while it is being built." },
  { icon: LifeBuoy, title: "We stay after launch", text: "Putting it live is the start. We help keep it running.", wide: true },
]

const steps = [
  { title: "Discover", text: "We agree on goals, audience and what success looks like." },
  { title: "Design", text: "A look made for your brand, shaped around the people who will use it." },
  { title: "Build", text: "Regular check-ins, so you see progress as it happens." },
  { title: "Launch", text: "We put it live and stay to keep it running." },
]

const orbits = [
  { size: "100%", seconds: 40, icon: Globe, label: "Websites" },
  { size: "72%", seconds: 28, icon: LayoutDashboard, label: "Web applications" },
  { size: "44%", seconds: 18, icon: Workflow, label: "Automation services" },
]

export function AboutStory() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // The manifesto lights up word by word as you scroll through it.
        gsap.fromTo(
          "[data-word]",
          { opacity: 0.14 },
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
      <section className="relative overflow-hidden pt-36 pb-20 sm:pt-44">
        <div className="container mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:px-8">
          <div>
            <p className="hero-rise flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-moss sm:text-sm">
              <span className="h-px w-8 bg-moss" />
              About kindyTech
            </p>
            <h1
              className="hero-rise mt-6 font-serif text-[2.9rem] leading-[1.05] text-foreground sm:text-6xl lg:text-7xl"
              style={{ animationDelay: "0.1s" }}
            >
              A software company that stays <span className="italic text-primary underline-swipe">close.</span>
            </h1>
            <p
              className="hero-rise mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl"
              style={{ animationDelay: "0.2s" }}
            >
              We are based in Dar es Salaam, Tanzania, and work with organisations from East Africa to the
              United States.
            </p>
          </div>

          {/* What we make, circling the company. */}
          <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[26rem]">
            <div className="absolute inset-[8%] glow-primary" />
            {orbits.map((o, i) => (
              <div
                key={o.label}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{ width: o.size, height: o.size }}
              >
                <div
                  className="relative h-full w-full animate-spin rounded-full border border-white/15"
                  style={{ animationDuration: `${o.seconds}s`, animationDelay: `-${i * 7}s` }}
                >
                  <span className="absolute left-1/2 top-0 -ml-6 -mt-6 block h-12 w-12">
                    <span
                      className="flex h-full w-full animate-spin items-center justify-center rounded-2xl bg-moss text-moss-foreground shadow-[0_0_32px_-4px_hsl(var(--moss)/0.7)]"
                      style={{ animationDuration: `${o.seconds}s`, animationDelay: `-${i * 7}s`, animationDirection: "reverse" }}
                    >
                      <o.icon className="h-5 w-5" />
                    </span>
                  </span>
                </div>
              </div>
            ))}
            <div className="glass !absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full">
              <span className="font-serif text-4xl italic text-primary">k</span>
              <span className="text-3xl font-bold text-foreground">T</span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 sm:py-36">
        <p
          data-manifesto
          className="container mx-auto max-w-5xl px-4 font-serif text-3xl leading-snug text-foreground sm:px-6 sm:text-5xl sm:leading-[1.25]"
        >
          {manifesto.split(" ").map((word, i) => (
            <span key={i}>
              <span data-word>{word}</span>{" "}
            </span>
          ))}
        </p>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Heading eyebrow="What we stand for" title="Four promises to" accent="you." />
          <ul className="mt-14 grid gap-5 md:grid-cols-3">
            {principles.map((p) => (
              <li
                key={p.title}
                data-reveal
                className={`glass spot group rounded-[2rem] p-8 sm:p-10 ${p.wide ? "md:col-span-2" : ""}`}
              >
                <p.icon className="h-9 w-9 text-moss transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
                <h3 className="mt-10 font-serif text-3xl text-foreground">{p.title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6">
          <Heading eyebrow="How we work" title="From first call to" accent="launch." />
          <ol data-steps className="relative mt-14 space-y-6 pl-16 sm:pl-24">
            <span aria-hidden className="absolute bottom-0 left-5 top-0 w-px bg-white/10 sm:left-8" />
            <span
              data-line
              aria-hidden
              className="absolute bottom-0 left-5 top-0 w-0.5 -translate-x-px origin-top bg-moss shadow-[0_0_16px_hsl(var(--moss))] sm:left-8"
            />
            {steps.map((step, i) => (
              <li key={step.title} className="relative">
                <span className="absolute -left-16 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-moss font-serif italic text-moss-foreground sm:-left-[5.5rem] sm:h-12 sm:w-12">
                  {i + 1}
                </span>
                <div data-reveal className="glass spot rounded-3xl p-7 sm:p-9">
                  <h3 className="font-serif text-2xl text-foreground sm:text-3xl">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="overflow-hidden py-20 sm:py-28">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Heading eyebrow="Proof" title="Built for real" accent="organisations." />
        </div>
        <div className="mt-12 -rotate-2 space-y-5">
          {[false, true].map((reverse) => (
            <div key={String(reverse)} aria-hidden={reverse} className="flex w-max animate-marquee" style={{ animationDirection: reverse ? "reverse" : "normal", animationDuration: "55s" }}>
              {/* Doubled so the loop has no seam. */}
              {[...projects, ...projects].map((p, i) => (
                <div
                  key={i}
                  className="relative mr-5 aspect-[16/10] w-72 shrink-0 overflow-hidden rounded-2xl border border-white/15 sm:w-[26rem]"
                >
                  <Image src={p.image} alt={i < projects.length ? `${p.title} website` : ""} fill sizes="420px" className="object-cover object-top" />
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <Link
            href="/work"
            data-magnetic
            className="glass spot inline-flex items-center gap-2 rounded-full px-7 py-4 font-semibold text-foreground"
          >
            See our work <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6">
          <FounderCard />
        </div>
      </section>
    </div>
  )
}
