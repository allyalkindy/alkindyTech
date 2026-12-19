"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"

// Keep these no longer than the first one, so the headline never re-wraps.
const WORDS = ["forward.", "faster.", "ahead.", "online.", "higher."]

export function TypedWord() {
  const [index, setIndex] = useState(0)
  const [length, setLength] = useState(WORDS[0].length)
  const [deleting, setDeleting] = useState(false)
  const [width, setWidth] = useState<number | null>(null)
  const letters = useRef<HTMLSpanElement>(null)
  const word = WORDS[index]
  const resting = !deleting && length === word.length

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // Slightly uneven keystrokes read as a person rather than a ticker.
    const delay = resting ? 2400 : deleting ? 65 : length === 0 ? 400 : 115 + Math.random() * 60
    const timer = setTimeout(() => {
      if (resting) setDeleting(true)
      else if (!deleting) setLength(length + 1)
      else if (length > 0) setLength(length - 1)
      else {
        setDeleting(false)
        setIndex((index + 1) % WORDS.length)
      }
    }, delay)
    return () => clearTimeout(timer)
  }, [index, length, deleting, resting])

  // Where the typed text ends: the cursor and underline glide to it.
  useLayoutEffect(() => {
    const el = letters.current
    if (!el) return
    const measure = () => {
      const last = el.children[length - 1] as HTMLElement | undefined
      setWidth(last ? last.offsetLeft + last.offsetWidth : 0)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [index, length])

  const glide = "duration-150 ease-out motion-reduce:transition-none"

  return (
    <>
      <span className="sr-only">{WORDS[0]}</span>
      <span aria-hidden className="relative inline-block italic text-primary">
        {/* Holds the width of the longest word so the line never re-wraps. */}
        <span className="invisible">{WORDS[0]}</span>
        <span ref={letters} className="absolute left-0 top-0 whitespace-nowrap">
          {word.split("").map((letter, i) => (
            <span
              key={`${index}-${i}`}
              className={`transition-opacity duration-200 motion-reduce:transition-none ${i < length ? "opacity-100" : "opacity-0"}`}
            >
              {letter}
            </span>
          ))}
        </span>
        <span
          className={`absolute -bottom-[0.02em] left-[0.05em] h-[0.07em] rounded-full bg-moss transition-[width] ${glide}`}
          style={{ width: width === null ? "calc(100% - 0.1em)" : Math.max(width - 6, 0) }}
        />
        <span
          className={`absolute left-0 top-[0.14em] h-[0.82em] w-[0.05em] rounded-full bg-moss transition-transform motion-reduce:hidden ${glide} ${resting ? "animate-pulse" : ""} ${width === null ? "opacity-0" : ""}`}
          style={{ transform: `translateX(${(width ?? 0) + 5}px)` }}
        />
      </span>
    </>
  )
}
