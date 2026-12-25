"use client"

// The sticker tile on the home page really works: type a link and the code in
// the picture becomes yours.

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { ToolScene, toolColour } from "./scenes"
import { qrPath } from "@/lib/qr-path"

export function LiveSticker({ title, qr, qrSize }: { title: string; qr: string; qrSize: number }) {
  const [link, setLink] = useState("")
  const [own, setOwn] = useState<{ path: string; size: number } | null>(null)

  useEffect(() => {
    const text = link.trim()
    if (!text) return setOwn(null)
    let left = false
    const wait = setTimeout(async () => {
      try {
        const { default: QRCode } = await import("qrcode")
        if (!left) setOwn(qrPath(QRCode, text))
      } catch {
        if (!left) setOwn(null)
      }
    }, 120)
    return () => {
      left = true
      clearTimeout(wait)
    }
  }, [link])

  const href = "/solutions/sticker-generator" + (link.trim() ? `?${new URLSearchParams({ link: link.trim() })}` : "")

  return (
    <div style={{ background: toolColour["sticker-generator"] }} className="flex h-full flex-col rounded-3xl p-5 text-[#0A0B10] lg:h-[21rem] lg:rounded-[2rem] lg:p-7">
      <div className="aspect-[16/9] lg:aspect-auto lg:min-h-0 lg:flex-1">
        <ToolScene slug="sticker-generator" qr={own?.path ?? qr} qrSize={own?.size ?? qrSize} own={!!own} />
      </div>
      <div className="mt-4 flex items-end justify-between gap-4">
        <h3 className="font-serif text-2xl leading-tight lg:text-[1.75rem]">{title}</h3>
        <p aria-live="polite" className="text-right text-sm font-semibold">{own ? "Your code is ready to scan" : "Try it here"}</p>
      </div>
      <div className="mt-3 flex gap-2">
        <input
          type="url"
          inputMode="url"
          autoComplete="off"
          maxLength={200}
          value={link}
          onChange={(e) => setLink(e.target.value)}
          aria-label="Your link, to turn into a QR code"
          placeholder="Type your link"
          className="min-h-12 min-w-0 flex-1 rounded-full bg-white px-5 text-base text-[#0A0B10] placeholder:text-[#565A6B] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#0A0B10]"
        />
        <Link
          href={href}
          aria-label="Open the Sticker Generator"
          className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#0A0B10] px-5 font-semibold text-white focus-visible:outline-[#0A0B10]"
        >
          Make it <ArrowUpRight aria-hidden className="h-5 w-5" />
        </Link>
      </div>
    </div>
  )
}
