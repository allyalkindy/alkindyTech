"use client"

// A one-off burst for finished sessions. Pure CSS transforms, no dependency;
// hidden entirely for people who prefer reduced motion.

import { useState } from "react"

const COLOURS = ["hsl(var(--primary))", "hsl(var(--moss))", "#e0a526", "#3b82a0"]

export function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 60 }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.4,
      duration: 1.8 + Math.random() * 1.4,
      drift: (Math.random() - 0.5) * 160,
      spin: 360 + Math.random() * 720,
      colour: COLOURS[i % COLOURS.length],
    })),
  )

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden motion-reduce:hidden print:hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={
            {
              left: `${p.left}%`,
              background: p.colour,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--drift": `${p.drift}px`,
              "--spin": `${p.spin}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
