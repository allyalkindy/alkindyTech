"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { ContactService } from "@/lib/contact"

const needs: Record<ContactService, string> = {
  website: "a website",
  "web-app": "a web app",
  "mobile-app": "a mobile app",
  software: "custom software",
  ai: "an AI solution",
  automation: "automation",
  "not-sure": "some advice",
}
const owners = ["my business", "a shop", "a school", "an organisation", "a new idea"]
const times = ["as soon as possible", "in the next few months", "with no rush"]

// The words look like the sentence; a real select sits invisibly on top, so
// phones and keyboards get their normal picker.
function Pick({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <span className="relative inline-block rounded-md border-b-[3px] border-moss italic text-primary transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-ring hover:text-foreground">
      <span aria-hidden>{options.find(([v]) => v === value)![1]}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none text-base opacity-0"
      >
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </span>
  )
}

const same = (list: string[]) => list.map((v): [string, string] => [v, v])

export function Brief() {
  const [need, setNeed] = useState<ContactService>("website")
  const [owner, setOwner] = useState(owners[0])
  const [time, setTime] = useState(times[0])
  const brief = `I need ${needs[need]} for ${owner}, ${time}.`

  return (
    <div className="mt-10 sm:mt-14">
      <p className="max-w-5xl font-serif text-[1.9rem] leading-[1.55] tracking-[-0.01em] text-foreground sm:text-5xl sm:leading-[1.45]">
        I need <Pick label="What you need" value={need} onChange={(v) => setNeed(v as ContactService)} options={Object.entries(needs)} /> for{" "}
        <Pick label="Who it is for" value={owner} onChange={setOwner} options={same(owners)} />,{" "}
        <Pick label="When you need it" value={time} onChange={setTime} options={same(times)} />.
      </p>
      <div className="mt-8 flex flex-col gap-5 sm:mt-10 sm:flex-row sm:items-center sm:gap-8">
        <Link
          href={`/contact?${new URLSearchParams({ service: need, brief })}#start`}
          className="inline-flex min-h-14 w-fit items-center gap-3 rounded-full bg-moss py-5 pl-9 pr-8 text-lg font-semibold text-moss-foreground transition-colors hover:bg-white"
        >
          Start a project
          <ArrowUpRight aria-hidden className="h-6 w-6" />
        </Link>
        <p className="max-w-xs text-lg text-foreground">Tap the words to change them. We reply within a day.</p>
      </div>
    </div>
  )
}
