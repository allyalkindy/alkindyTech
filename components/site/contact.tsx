import Image from "next/image"
import { ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react"

const methods = [
  { icon: MessageCircle, label: "WhatsApp", value: "+255 655 206 601", href: "https://wa.me/255655206601" },
  { icon: Mail, label: "Email", value: "allymohammedsaid126@gmail.com", href: "mailto:allymohammedsaid126@gmail.com" },
  { icon: Phone, label: "Call", value: "+255 655 206 601", href: "tel:+255655206601" },
]

export function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden pt-24 pb-28 sm:pt-32 sm:pb-40">
      <Image src="/assets/art/ribbon.jpg" alt="" fill sizes="100vw" className="object-cover object-bottom" />
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-background to-transparent" />

      <div className="container relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="glass glass-deep rounded-[2.5rem] px-5 py-12 text-center sm:px-12 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-moss">Anywhere in the world</p>
          <h2 className="mt-5 font-serif text-4xl sm:text-6xl leading-[1.08] text-foreground">
            Have something to <span className="italic text-primary underline-swipe">build?</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
            Tell us about it. We reply within a day.
          </p>
          <ul className="mt-10 grid gap-3 text-left md:grid-cols-[1fr_1.5fr_1fr]">
            {methods.map((m) => (
              <li key={m.label}>
                <a
                  href={m.href}
                  target={m.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="spot group relative isolate flex h-full items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.06] p-4 transition-colors hover:border-moss/60"
                >
                  <m.icon className="h-5 w-5 shrink-0 text-moss" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-foreground">{m.label}</span>
                    <span className="block break-all text-xs text-muted-foreground">{m.value}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-moss" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
