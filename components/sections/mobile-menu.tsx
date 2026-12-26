"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Mail, Phone } from "lucide-react"
import { projects } from "@/lib/projects"

const INK = "#0A0B10"
const tile = "block h-full w-full"

// A small picture of what is behind each door.
const pictures: Record<string, { bg: string; art: React.ReactNode }> = {
  "/services": {
    bg: "#6B7BFF",
    art: (
      <svg viewBox="0 0 84 60" className={tile}>
        <rect x="14" y="13" width="50" height="37" rx="5" fill="#F2F3FA" stroke={INK} strokeWidth="2.5" />
        <path d="M14 18a5 5 0 0 1 5-5h40a5 5 0 0 1 5 5v5H14z" fill={INK} />
        <path d="M21 31h16M21 37h11" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <rect x="55" y="25" width="17" height="29" rx="4" fill="#C6F432" stroke={INK} strokeWidth="2.5" />
      </svg>
    ),
  },
  "/work": {
    bg: projects[0].colour,
    art: <Image src={projects[0].image.src} alt="" width={168} height={355} sizes="96px" className="h-auto w-full pl-2 pt-2" />,
  },
  "/solutions": {
    bg: "#23264A",
    art: (
      <svg viewBox="0 0 84 60" className={tile} strokeWidth="4.5" strokeLinecap="round">
        <path d="M16 26v8M25 19v22M34 12v36M43 21v18" stroke="#C6F432" />
        <path d="M52 15v30M61 23v14M70 27v6" stroke="#fff" />
      </svg>
    ),
  },
  "/blog": {
    bg: "#FFC9B8",
    art: (
      <svg viewBox="0 0 84 60" className={tile}>
        <path d="M42 17c-8-6-18-7-27-5v34c9-2 19-1 27 5 8-6 18-7 27-5V12c-9-2-19-1-27 5z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M42 17v34M22 22c4-.4 8 .2 12 2M22 31c4-.4 8 .2 12 2M50 24c4-1.800 8-2.400 12-2M50 33c4-1.800 8-2.400 12-2" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  "/about": {
    bg: "#A9B4FF",
    art: <Image src="/assets/founder.webp" alt="" width={168} height={168} sizes="96px" className="h-full w-full object-cover object-top" />,
  },
}

const reach = [
  { name: "WhatsApp", href: "https://wa.me/255655206601", icon: <Image src="/assets/apps/whatsapp.svg" alt="" width={20} height={20} unoptimized className="brightness-0" /> },
  { name: "Email", href: "mailto:allymohammedsaid126@gmail.com", icon: <Mail aria-hidden className="h-5 w-5" /> },
  { name: "Call", href: "tel:+255655206601", icon: <Phone aria-hidden className="h-5 w-5" /> },
]

/** The menu on phones and tablets: a full screen that opens out of the menu button. */
export function MobileMenu({
  items,
  isActive,
  closing,
  onClosed,
  onPick,
}: {
  items: { name: string; href: string }[]
  isActive: (href: string) => boolean
  closing: boolean
  onClosed: () => void
  onPick: (href: string) => void
}) {
  const panel = useRef<HTMLDivElement>(null)

  // Everything behind the menu is out of reach while it is open.
  useEffect(() => {
    const el = panel.current!
    const behind = Array.from(el.parentElement!.children).filter((n) => n !== el && !n.matches("header"))
    behind.forEach((n) => n.setAttribute("inert", ""))
    const root = document.documentElement
    root.style.overflowY = "hidden"
    return () => {
      behind.forEach((n) => n.removeAttribute("inert"))
      root.style.overflowY = ""
    }
  }, [])

  return (
    <div
      ref={panel}
      id="mobile-menu"
      data-lenis-prevent
      data-closing={closing || undefined}
      onAnimationEnd={(e) => e.target === e.currentTarget && closing && onClosed()}
      className="menu-screen lime fixed inset-0 z-[49] overflow-y-auto overscroll-contain bg-background text-foreground lg:hidden print:hidden"
    >
      <div className="mx-auto flex min-h-full max-w-3xl flex-col px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-24 sm:px-8 sm:pt-28 [@media(max-height:480px)]:max-w-none [@media(max-height:480px)]:pt-20">
        <nav aria-label="Menu" className="flex flex-1 flex-col justify-end">
          <ul className="gap-x-10 [@media(max-height:480px)]:grid [@media(max-height:480px)]:grid-cols-2">
            {items.map((item, i) => {
              const active = isActive(item.href)
              return (
                <li key={item.href} className="menu-row border-t-2 border-foreground/90" style={{ "--i": i } as React.CSSProperties}>
                  <Link
                    href={item.href}
                    onClick={() => onPick(item.href)}
                    aria-current={active ? "page" : undefined}
                    className="group flex min-h-14 items-center justify-between gap-4 py-[clamp(0.35rem,1.1svh,0.9rem)]"
                  >
                    <span className={`font-serif text-[clamp(2.1rem,min(15vw,7.2svh),5.5rem)] leading-[1.05] tracking-[-0.025em] ${active ? "italic" : ""}`}>
                      {item.name}
                      {active && <span aria-hidden className="ml-3 inline-block h-[0.24em] w-[0.24em] rounded-full bg-foreground align-middle" />}
                    </span>
                    <span
                      aria-hidden
                      style={{ background: pictures[item.href].bg }}
                      className="block aspect-[7/5] h-[clamp(2.75rem,min(15vw,7.2svh),5.25rem)] shrink-0 -rotate-3 overflow-hidden rounded-xl transition-transform duration-300 group-active:rotate-0 group-active:scale-110"
                    >
                      {pictures[item.href].art}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="menu-row border-t-2 border-foreground/90 pt-4" style={{ "--i": items.length } as React.CSSProperties}>
          <Link
            href="/contact"
            onClick={() => onPick("/contact")}
            aria-current={isActive("/contact") ? "page" : undefined}
            className="flex min-h-[3.75rem] items-center justify-between rounded-full bg-foreground pl-7 pr-6 text-lg font-semibold text-white"
          >
            Start a project
            <ArrowUpRight aria-hidden className="h-6 w-6" />
          </Link>
          <ul className="mt-2.5 grid grid-cols-3 gap-2">
            {reach.map((r) => (
              <li key={r.name}>
                <a
                  href={r.href}
                  {...(r.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-foreground px-2 text-[15px] font-semibold"
                >
                  <span className="hidden shrink-0 min-[430px]:block">{r.icon}</span>
                  {r.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
