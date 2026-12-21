import Image from "next/image"
import { Check, Globe, LayoutDashboard, Workflow } from "lucide-react"
import { Heading } from "./heading"
import { MoreLink } from "./more-link"

const services = [
  {
    icon: Globe,
    title: "Websites",
    description: "Fast, distinctive sites that explain what you do and turn visitors into enquiries.",
    points: ["Custom design", "Search-friendly", "Works on every phone"],
  },
  {
    icon: LayoutDashboard,
    title: "Web applications",
    description: "Booking, membership, stock and ordering systems shaped around how you work.",
    points: ["Accounts and roles", "Payments and orders", "Admin dashboards"],
  },
  {
    icon: Workflow,
    title: "Automation services",
    description: "Hand repetitive work to software, so your team spends its time on people.",
    points: ["Connect your tools", "Automatic messages and reports", "Document and data handling"],
  },
]

export function Services() {
  return (
    <section id="services" className="relative overflow-hidden py-24 sm:py-32">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Heading eyebrow="Services" title="Three things, done" accent="properly.">
          Website design, web application development and automation services, built in Dar es Salaam for clients in
          Tanzania and around the world.
        </Heading>
        <div data-reveal className="relative mt-8 aspect-[4/3] sm:aspect-[16/9]">
          <Image
            src="/assets/art/system.jpg"
            alt="Illustration of a software system drawn as a small city of screens, servers and pipelines"
            fill
            sizes="(min-width: 1280px) 1216px, 100vw"
            className="object-cover [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_75%)]"
          />
        </div>
        <ul className="relative mt-6 grid gap-5 sm:mt-10 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.title} data-reveal className="glass glass-deep spot rounded-[2rem] p-8">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-moss text-moss-foreground shadow-[0_0_32px_-4px_hsl(var(--moss)/0.6)]">
                <s.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-6 font-serif text-2xl text-foreground">{s.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{s.description}</p>
              <ul className="mt-6 space-y-2.5">
                {s.points.map((point) => (
                  <li key={point} className="flex items-center gap-2.5 text-sm text-foreground/85">
                    <Check className="h-4 w-4 shrink-0 text-moss" />
                    {point}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <MoreLink href="/services">All about our services</MoreLink>
      </div>
    </section>
  )
}
