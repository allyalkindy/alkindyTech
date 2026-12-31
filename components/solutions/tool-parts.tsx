"use client"

import { useState } from "react"
import { ArrowUp, Loader2 } from "lucide-react"

export function StepTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="mb-4 flex items-baseline gap-3 font-serif text-2xl text-foreground sm:text-3xl">
      <span className="text-primary">{n}.</span> {children}
    </h2>
  )
}

/** One big button that opens the file picker and also takes a dropped file. */
export function DropZone({ title, hint, busy, onPick, onFile }: { title: string; hint: string; busy?: string | false; onPick: () => void; onFile: (file?: File) => void }) {
  const [over, setOver] = useState(false)
  return (
    <button
      type="button"
      disabled={!!busy}
      onClick={onPick}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        onFile(e.dataTransfer.files?.[0])
      }}
      className={`group flex w-full items-center gap-5 rounded-[1.75rem] border-2 p-5 text-left transition-colors sm:gap-7 sm:p-8 ${over ? "border-foreground bg-moss text-moss-foreground" : "border-foreground/15 bg-card hover:border-foreground"}`}
    >
      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-moss text-moss-foreground sm:h-20 sm:w-20">
        {busy ? <Loader2 aria-hidden className="h-7 w-7 animate-spin" /> : <ArrowUp aria-hidden className="h-7 w-7 transition-transform duration-300 group-hover:-translate-y-1 sm:h-8 sm:w-8" />}
      </span>
      <span className="min-w-0">
        <span aria-live="polite" className="block font-serif text-2xl leading-tight sm:text-3xl">{busy || title}</span>
        <span className={`mt-1.5 block leading-relaxed ${over ? "" : "text-muted-foreground"}`}>{hint}</span>
      </span>
    </button>
  )
}
