import Image from "next/image"
import { Heading } from "./heading"

const steps = [
  { title: "Discover", text: "We agree on goals, audience and what success looks like." },
  { title: "Design", text: "A look made for your brand. No templates." },
  { title: "Build", text: "Regular check-ins, so you see progress as it happens." },
  { title: "Launch", text: "We put it live and stay to keep it running." },
]

export function About() {
  return (
    <section id="about" className="py-24 sm:py-32">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Heading eyebrow="How we work" title="From first call to" accent="launch." />

        <ol className="relative mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <span aria-hidden className="absolute left-0 right-0 top-12 hidden h-px bg-gradient-to-r from-transparent via-moss/70 to-transparent lg:block" />
          {steps.map((step, i) => (
            <li key={step.title} data-reveal className="glass spot rounded-3xl p-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-moss font-serif italic text-moss-foreground">
                {i + 1}
              </span>
              <h3 className="mt-6 font-serif text-2xl text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>

        <div data-reveal className="glass mt-10 grid items-center gap-8 rounded-[2rem] p-5 sm:p-8 md:grid-cols-[220px_1fr]">
          <div className="relative mx-auto aspect-[4/5] w-48 overflow-hidden rounded-t-full rounded-b-3xl border border-white/15 md:w-full">
            <Image src="/assets/Ally.M.Said.jpeg" alt="Ally M. Said, founder of kindyTech" fill sizes="220px" className="object-cover" />
          </div>
          <div>
            <p className="font-serif text-2xl sm:text-3xl leading-snug text-foreground">
              You talk to the person who builds your product, so nothing gets lost on the way.
            </p>
            <p className="mt-5 text-sm font-semibold text-moss">Ally M. Said</p>
            <p className="text-sm text-muted-foreground">Founder, kindyTech · Dar es Salaam, Tanzania</p>
          </div>
        </div>
      </div>
    </section>
  )
}
