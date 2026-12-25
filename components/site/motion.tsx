"use client"

// One place for site-wide motion: Lenis smooth scrolling (desktop only),
// magnetic buttons, scroll reveals ([data-reveal]) and the pointer light on
// .spot cards. All movement is skipped for reduced motion.

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { ArrowUpRight } from "lucide-react"
import "lenis/dist/lenis.css"

export function SiteMotion() {
  const pathname = usePathname()
  const badge = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Touch devices already scroll smoothly; tool pages manage their own.
    const wantsSmooth =
      window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches &&
      !pathname.startsWith("/solutions/")
    if (!wantsSmooth) return

    // Loaded on demand, so phones never download it.
    let stop: (() => void) | undefined
    let left = false
    import("lenis")
      .then(({ default: Lenis }) => {
        if (left) return
        const lenis = new Lenis({ autoRaf: true, allowNestedScroll: true, anchors: { offset: -88 } })
        stop = () => lenis.destroy()
      })
      .catch(() => {}) // Ordinary scrolling still works.
    return () => {
      left = true
      stop?.()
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

  // Magnetic buttons: whatever button-sized control is under the mouse leans
  // towards it. One delegated listener, so buttons added later work too.
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return
    let current: HTMLElement | null = null

    const release = () => {
      if (current) current.style.translate = ""
      current = null
    }
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>('a, button, [role="button"]') ?? null
      if (el !== current) release()
      if (!el || el.matches(":disabled, [role=switch], [aria-disabled=true]")) return
      const box = el.getBoundingClientRect()
      // Cards, drop zones and full-width bars stay put.
      if (box.width > 340 || box.height > 90) return
      current = el
      el.classList.add("magnet")
      // Measure from where the button rests, not from where it has moved to.
      const [dx = 0, dy = 0] = el.style.translate.split(" ").map((v) => parseFloat(v) || 0)
      const x = e.clientX - (box.left - dx + box.width / 2)
      const y = e.clientY - (box.top - dy + box.height / 2)
      const clamp = (v: number) => Math.max(-9, Math.min(9, v))
      el.style.translate = `${clamp(x * 0.22)}px ${clamp(y * 0.35)}px`
    }

    document.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", release)
    return () => {
      release()
      document.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", release)
    }
  }, [])

  // Reveals. Only what is still below the screen is ever hidden, so nothing
  // the visitor can already see blinks, and without JavaScript all of it shows.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const waiting = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter((el) => {
      const box = el.getBoundingClientRect()
      return box.top > window.innerHeight && box.left < window.innerWidth
    })
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue
          observer.unobserve(target)
          target.classList.replace("reveal-wait", "reveal-in")
          target.addEventListener("animationend", (e) => e.target === target && target.classList.remove("reveal-in"))
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    )
    for (const el of waiting) {
      el.classList.add("reveal-wait")
      observer.observe(el)
    }
    return () => {
      observer.disconnect()
      for (const el of waiting) el.classList.remove("reveal-wait", "reveal-in")
    }
  }, [pathname])

  // A badge follows the mouse over anything that opens a client's site.
  useEffect(() => {
    const el = badge.current
    if (!el || !window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return
    let x = 0, y = 0, frame = 0
    const place = () => {
      frame = 0
      const over = document.elementFromPoint(x, y)?.closest("[data-visit]")
      el.toggleAttribute("data-on", !!over)
      el.style.translate = `${x}px ${y}px`
    }
    const onMove = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      if (!frame) frame = requestAnimationFrame(place)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(place)
    }
    document.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      el.removeAttribute("data-on")
      document.removeEventListener("pointermove", onMove)
      window.removeEventListener("scroll", onScroll)
    }
  }, [pathname])

  // The client strip hurries along while the page is being scrolled.
  useEffect(() => {
    const strip = document.querySelector<HTMLElement>("[data-rush]")
    if (!strip || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let last = window.scrollY, rate = 1, frame = 0
    const settle = () => {
      frame = 0
      rate += (1 - rate) * 0.06
      for (const a of strip.getAnimations()) a.playbackRate = rate
      if (rate > 1.02) frame = requestAnimationFrame(settle)
    }
    const onScroll = () => {
      rate = Math.min(9, rate + Math.abs(window.scrollY - last) * 0.02)
      last = window.scrollY
      if (!frame) frame = requestAnimationFrame(settle)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
    }
  }, [pathname])

  return (
    <div ref={badge} aria-hidden className="visit-badge">
      <span>
        Visit <ArrowUpRight className="h-5 w-5" />
      </span>
    </div>
  )
}
