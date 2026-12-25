"use client"

import { useState } from "react"
import { Check, Link2 } from "lucide-react"

export function Share({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      window.prompt("Nakili kiungo hiki:", url)
    }
  }
  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-14 items-center gap-3 rounded-full bg-[#0F6B3F] px-7 text-lg font-semibold text-white transition-colors hover:bg-[#0B5230]"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.500-.700-1.700-.800-.2-.1-.4-.1-.6.1l-.7.900c-.1.2-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.7-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.900-.9 2.100s.9 2.500 1 2.600c.1.2 1.800 2.700 4.300 3.800 1.600.7 2.200.7 3 .6.5-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.1-1.200l-.5-.5Z" />
        </svg>
        Tuma kwa WhatsApp
      </a>
      <button type="button" onClick={copy} className="inline-flex min-h-14 items-center gap-3 rounded-full border-2 border-foreground px-7 text-lg font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background">
        {copied ? <Check aria-hidden className="h-5 w-5" /> : <Link2 aria-hidden className="h-5 w-5" />}
        <span aria-live="polite">{copied ? "Kimenakiliwa" : "Nakili kiungo"}</span>
      </button>
    </div>
  )
}
