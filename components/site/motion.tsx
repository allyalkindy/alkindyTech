"use client"

// One place for site-wide motion: Lenis smooth scrolling (desktop only),
// GSAP scroll reveals ([data-reveal]) and parallax ([data-parallax]), and the
// pointer light on .spot cards. All of it is skipped for reduced motion.

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import Lenis from "lenis"
import "lenis/dist/lenis.css"

gsap.registerPlugin(useGSAP, ScrollTrigger)

export function SiteMotion() {
  const pathname = usePathname()

  useEffect(() => {
    // Touch devices already scroll smoothly; tool pages manage their own.
    const wantsSmooth =
      window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches &&
      !pathname.startsWith("/solutions/")
    if (!wantsSmooth) return

    const lenis = new Lenis({ allowNestedScroll: true, anchors: { offset: -88 } })
    lenis.on("scroll", ScrollTrigger.update)
    const raf = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
    }
  }, [pathname])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.<HTMLElement>(".spot")
      if (!card) return
      const box = card.getBoundingClientRect()
      card.style.setProperty("--mx", `${e.clientX - box.left}px`)
      card.style.setProperty("--my", `${e.clientY - box.top}px`)
    }
    document.addEventListener("pointermove", onMove, { passive: true })
    return () => document.removeEventListener("pointermove", onMove)
  }, [])

  // Buttons marked [data-magnetic] lean towards the mouse.
  useGSAP(
    () => {
      if (!window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return
      const cleanups = gsap.utils.toArray<HTMLElement>("[data-magnetic]").map((el) => {
        const x = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" })
        const y = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" })
        const move = (e: PointerEvent) => {
          const box = el.getBoundingClientRect()
          x((e.clientX - box.left - box.width / 2) * 0.22)
          y((e.clientY - box.top - box.height / 2) * 0.32)
        }
        const leave = () => {
          x(0)
          y(0)
        }
        el.addEventListener("pointermove", move)
        el.addEventListener("pointerleave", leave)
        return () => {
          el.removeEventListener("pointermove", move)
          el.removeEventListener("pointerleave", leave)
        }
      })
      return () => cleanups.forEach((fn) => fn())
    },
    { dependencies: [pathname], revertOnUpdate: true },
  )

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.from(el, {
            y: 40,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            clearProps: "opacity,transform",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          })
        })
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          gsap.to(el, {
            yPercent: Number(el.dataset.parallax),
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top top", end: "bottom top", scrub: true },
          })
        })
      })
    },
    { dependencies: [pathname], revertOnUpdate: true },
  )

  return null
}
