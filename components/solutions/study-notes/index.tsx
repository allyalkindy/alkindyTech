"use client"

// YouTube Study Notes — paste a link, get structured study notes.
// POST /api/study-notes { url, style, language } returns the notes plus
// video metadata; timestamps in the notes seek the embedded player.

import { useCallback, useEffect, useRef, useState } from "react"
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Loader2,
  Printer,
  RotateCcw,
  Sparkles,
} from "lucide-react"
import { toast } from "sonner"
import {
  NOTE_LANGUAGES,
  NOTE_STYLES,
  type NoteLanguage,
  type NoteStyle,
  type StudyNotesResponse,
} from "@/lib/study-notes/types"
import { NotesDocument } from "./notes-document"
import { notesToMarkdown, sectionId, slugify } from "./utils"

type Status = "idle" | "loading" | "ready" | "error"

const STAGES = [
  "Checking the video…",
  "Watching the lecture…",
  "Picking out the key ideas…",
  "Organising notes by topic…",
  "Writing revision questions…",
  "Almost done, polishing your notes…",
]

export function StudyNotesTool() {
  const [url, setUrl] = useState("")
  const [style, setStyle] = useState<NoteStyle>("detailed")
  const [language, setLanguage] = useState<NoteLanguage>("english")
  const [status, setStatus] = useState<Status>("idle")
  const [error, setError] = useState("")
  const [data, setData] = useState<StudyNotesResponse | null>(null)
  const [stage, setStage] = useState(0)

  const playerRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  // Rotate the loading message every 9 seconds.
  useEffect(() => {
    if (status !== "loading") return
    setStage(0)
    const t = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 9000)
    return () => clearInterval(t)
  }, [status])

  // Bring the finished notes into view.
  useEffect(() => {
    if (status === "ready") resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [status])

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (!url.trim() || status === "loading") return
      setStatus("loading")
      setError("")
      try {
        const res = await fetch("/api/study-notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: url.trim(), style, language }),
        })
        const json = await res.json().catch(() => null)
        if (!res.ok) throw new Error(json?.error ?? "Couldn't create notes for that video")
        setData(json as StudyNotesResponse)
        setStatus("ready")
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong")
        setStatus("error")
      }
    },
    [url, style, language, status],
  )

  const seek = useCallback((seconds: number) => {
    const win = iframeRef.current?.contentWindow
    if (!win) return
    const send = (func: string, args: unknown[] = []) =>
      win.postMessage(JSON.stringify({ event: "command", func, args }), "*")
    send("seekTo", [seconds, true])
    send("playVideo")

    // On small screens the player scrolls away; bring it back.
    const box = playerRef.current?.getBoundingClientRect()
    if (box && (box.bottom < 0 || box.top > window.innerHeight)) {
      playerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
    }
  }, [])

  const reset = () => {
    setData(null)
    setStatus("idle")
    setUrl("")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const copyMarkdown = async () => {
    if (!data) return
    try {
      await navigator.clipboard.writeText(notesToMarkdown(data))
      toast.success("Notes copied as Markdown")
    } catch {
      toast.error("Couldn't copy. Try the Markdown download instead.")
    }
  }

  const downloadMarkdown = () => {
    if (!data) return
    const blob = new Blob([notesToMarkdown(data)], { type: "text/markdown;charset=utf-8" })
    const href = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = href
    a.download = `${slugify(data.notes.title)}.md`
    a.click()
    URL.revokeObjectURL(href)
  }

  // --- Result ---------------------------------------------------------
  if (status === "ready" && data) {
    const pill =
      "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
    return (
      <div ref={resultRef} className="scroll-mt-24 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] items-start">
        <aside className="lg:sticky lg:top-24 space-y-5 print:hidden">
          <div ref={playerRef} className="aspect-video overflow-hidden rounded-2xl border border-border bg-black shadow-professional">
            <iframe
              ref={iframeRef}
              src={`https://www.youtube-nocookie.com/embed/${data.video.id}?enablejsapi=1&rel=0`}
              title={data.video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
          <div>
            <p className="font-serif text-lg leading-snug text-foreground">{data.video.title}</p>
            {data.video.channel && <p className="mt-1 text-sm text-muted-foreground">{data.video.channel}</p>}
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={copyMarkdown} className={pill}>
              <Copy className="w-3.5 h-3.5" /> Copy
            </button>
            <button type="button" onClick={downloadMarkdown} className={pill}>
              <Download className="w-3.5 h-3.5" /> Markdown
            </button>
            <button type="button" onClick={() => window.print()} className={pill}>
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </button>
            <button type="button" onClick={reset} className={pill}>
              <RotateCcw className="w-3.5 h-3.5" /> New video
            </button>
          </div>

          {data.notes.sections.length > 0 && (
            <nav aria-label="Contents" className="hidden lg:block rounded-2xl border border-border bg-card p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Contents</p>
              <ol className="space-y-2 max-h-72 overflow-y-auto no-scrollbar">
                {data.notes.sections.map((sec, i) => (
                  <li key={i}>
                    <a
                      href={`#${sectionId(i, sec.title)}`}
                      className="flex gap-3 text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      <span className="font-serif italic text-primary/70 shrink-0">{String(i + 1).padStart(2, "0")}</span>
                      <span>{sec.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
        </aside>

        <NotesDocument data={data} onSeek={seek} />
      </div>
    )
  }

  // --- Form / loading / error -----------------------------------------
  const loading = status === "loading"
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border bg-card shadow-professional p-5 sm:p-7 space-y-6"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="url"
            inputMode="url"
            required
            disabled={loading}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste a YouTube link…"
            className="flex-1 rounded-full border border-border bg-background px-5 py-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="inline-flex items-center justify-center gap-2 bg-foreground text-background rounded-full px-7 py-3.5 text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? "Working…" : "Create notes"}
          </button>
        </div>

        <fieldset disabled={loading} className="space-y-3">
          <legend className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Note style</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {(Object.keys(NOTE_STYLES) as NoteStyle[]).map((key) => {
              const selected = style === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStyle(key)}
                  aria-pressed={selected}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    selected ? "border-primary bg-primary/[0.07]" : "border-border hover:border-primary/40"
                  }`}
                >
                  <span className="flex items-center justify-between">
                    <span className="font-serif text-base text-foreground">{NOTE_STYLES[key].label}</span>
                    {selected && <Check className="w-4 h-4 text-primary" />}
                  </span>
                  <span className="mt-1 block text-xs leading-snug text-muted-foreground">{NOTE_STYLES[key].hint}</span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <fieldset disabled={loading}>
          <legend className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Language</legend>
          <div className="inline-flex flex-wrap rounded-full border border-border bg-background p-1">
            {(Object.keys(NOTE_LANGUAGES) as NoteLanguage[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setLanguage(key)}
                aria-pressed={language === key}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  language === key ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {NOTE_LANGUAGES[key].label}
              </button>
            ))}
          </div>
        </fieldset>
      </form>

      {loading && (
        <div className="rounded-2xl border border-border bg-card shadow-professional p-6 sm:p-7" aria-live="polite">
          <div className="flex items-center gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <p className="font-serif text-lg text-foreground">{STAGES[stage]}</p>
          </div>
          <div className="mt-6 space-y-3 animate-pulse">
            <div className="h-3 w-2/3 rounded-full bg-muted" />
            <div className="h-3 w-full rounded-full bg-muted" />
            <div className="h-3 w-5/6 rounded-full bg-muted" />
            <div className="h-3 w-1/2 rounded-full bg-muted" />
          </div>
          <p className="mt-6 text-xs text-muted-foreground">Long lectures take a minute or two.</p>
        </div>
      )}

      {status === "error" && (
        <div className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
          <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
          <p className="text-sm text-foreground">{error}</p>
        </div>
      )}
    </div>
  )
}
