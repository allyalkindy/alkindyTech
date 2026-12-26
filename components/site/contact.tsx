import Image from "next/image"
import { Brief } from "./brief"
import { contactMethods } from "./contact-methods"

export function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden pb-14 pt-24 sm:pb-20 sm:pt-36">
      {/* The art fades out at both ends, whatever the length of the section. */}
      <div aria-hidden className="absolute inset-0 [mask-image:linear-gradient(transparent,#000_35%,#000_60%,transparent)]">
        <Image src="/assets/art/ribbon.jpg" alt="" fill sizes="100vw" className="object-cover object-bottom opacity-60" />
      </div>

      <div className="container relative mx-auto max-w-[84rem] px-4 sm:px-6">
        <h2 data-reveal className="font-serif text-[clamp(3.6rem,12vw,11.5rem)] leading-[0.92] tracking-[-0.03em] text-foreground">
          Have something to <span className="italic text-primary underline-swipe">build?</span>
        </h2>
        <Brief />

        <ul className="mt-14 grid border-t border-white/25 sm:mt-20 lg:grid-cols-[1fr_1.4fr_1fr]">
          {contactMethods.map((m) => (
            <li key={m.label} className="border-b border-white/25 lg:border-b-0 lg:[&:not(:first-child)]:border-l lg:[&:not(:first-child)]:pl-8">
              <a
                href={m.href}
                target={m.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="group flex items-center gap-4 py-5 pr-4 lg:py-8"
              >
                {m.icon}
                <span className="min-w-0">
                  <span className="block font-serif text-2xl text-foreground transition-colors group-hover:text-moss">{m.label}</span>
                  <span className="block text-foreground/85 [overflow-wrap:anywhere]">{m.value}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
