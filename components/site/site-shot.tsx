"use client"

// A client's real page behind a window. As the visitor scrolls ours, theirs
// scrolls too. With reduced motion it simply shows the top of the page.

import { useEffect, useRef } from "react"
import Image from "next/image"
import type { Project } from "@/lib/projects"

export function SiteShot({ src, alt, sizes, priority }: { src: Project["image"]; alt: string; sizes: string; priority?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const box = ref.current!
    const page = box.firstElementChild as HTMLElement
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const panel = box.closest<HTMLElement>("li")
    const stack = box.closest<HTMLElement>("[data-stack]")
    const index = stack && panel ? Array.from(stack.children).indexOf(panel) : 0
    let frame = 0

    const update = () => {
      frame = 0
      const vh = window.innerHeight
      let p: number
      if (stack && panel && window.innerWidth >= 1024) {
        // Panels are pinned, so measure from where this one would sit unpinned.
        const step = (stack.offsetHeight - panel.offsetHeight) / Math.max(stack.children.length - 1, 1)
        const top = stack.getBoundingClientRect().top + step * index
        p = (vh * 0.3 - top) / (vh * 0.3 + step * 0.55)
      } else {
        const rect = box.getBoundingClientRect()
        p = (vh * 0.45 - rect.top) / (rect.height + vh * 0.15)
      }
      const spare = Math.max(page.offsetHeight - box.offsetHeight, 0)
      page.style.transform = `translate3d(0, ${-Math.min(Math.max(p, 0), 1) * spare}px, 0)`
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    // Only listen while the window is near the screen.
    const near = new IntersectionObserver(
      ([entry]) => {
        window.removeEventListener("scroll", queue)
        if (entry.isIntersecting) window.addEventListener("scroll", queue, { passive: true })
        queue()
      },
      { rootMargin: "20% 0px" },
    )
    near.observe(box)
    window.addEventListener("resize", queue)
    return () => {
      near.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
    }
  }, [])

  return (
    <span ref={ref} className="absolute inset-0 block overflow-hidden">
      <Image src={src.src} width={src.width} height={src.height} alt={alt} sizes={sizes} priority={priority} className="block h-auto min-h-full w-full object-cover object-left-top will-change-transform" />
    </span>
  )
}
