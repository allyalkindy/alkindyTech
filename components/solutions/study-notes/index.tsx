"use client"

// YouTube Study Notes — paste a link, get structured study notes.
// POST /api/study-notes { url, style, language } returns the notes plus
// video metadata; timestamps in the notes seek the embedded player.

import { useCallback, useEffect, useRef, useState } from "react"
import {
  Check,
  Copy,
  Download,
  FileText,
  Layers,
  Loader2,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  Zap,
} from "lucide-react"
import { toast } from "sonner"
import { ErrorPanel } from "@/components/site/error-panel"
import { connectionProblem, notYouTubeProblem, ProblemError, readProblem, spokenDuration, toProblem, type Problem } from "@/lib/errors"
import { isValidYouTubeUrl } from "@/lib/youtubeUtils/utils"
import {
  NOTE_LANGUAGES,
  NOTE_STYLES,
  type NoteLanguage,
  type NoteStyle,
  type StudyNotesEvent,
  type StudyNotesResponse,
} from "@/lib/study-notes/types"
import { NotesDocument } from "./notes-document"
import { Flashcards } from "./flashcards"
import { Library } from "./library"
import { Quiz } from "./quiz"
import {
  loadLibrary,
  loadStreak,
  notesKey,
  removeFromLibrary,
  saveToLibrary,
  type SavedNotes,
} from "./storage"
import { notesToMarkdown, sectionId, slugify } from "./utils"

type Status = "idle" | "loading" | "ready" | "error"
type Tab = "notes" | "cards" | "quiz"

const PLAYER_ORIGIN = "https://www.youtube-nocookie.com"

const STAGES = [
  "Checking the video…",
  "Watching the lecture…",
  "Picking out the key ideas…",
  "Organising notes by topic…",
  "Writing revision questions…",
  "Almost done, polishing your notes…",
]

type Progress = Pick<Extract<StudyNotesEvent, { type: "progress" }>, "done" | "total" | "duration">

const notFinished: Problem = {
  kind: "long",
  title: "We're not quite finished",
  detail: "The AI service is slow at the moment, so some parts of this long video are still missing.",
  tips: ["The parts we finished are saved. Press Carry on and we'll only do the rest.", "Or come back later today with the same link and settings."],
  retry: true,
  code: "NOTES-PARTS",
}

/** Sends one request and reports each event as it arrives. Resolves with the last one. */
async function requestNotes(body: object, onProgress: (p: Progress) => void): Promise<StudyNotesEvent | null> {
  const res = await fetch("/api/study-notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok || !res.body) throw new ProblemError(readProblem(await res.json().catch(() => null), connectionProblem()))

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let last: StudyNotesEvent | null = null
  let text = ""
  const read = (line: string) => {
    if (!line.trim()) return
    const event = JSON.parse(line) as StudyNotesEvent
    if (event.type === "progress") onProgress(event)
    else if (event.type !== "beat") last = event
  }
  for (;;) {
    const { done, value } = await reader.read()
    text += decoder.decode(value, { stream: !done })
    const lines = text.split("\n")
    text = lines.pop()!
    lines.forEach(read)
    if (done) break
  }
  read(text)
  return last
}

export function StudyNotesTool() {
  const [url, setUrl] = useState("")
  const [style, setStyle] = useState<NoteStyle>("detailed")
  const [language, setLanguage] = useState<NoteLanguage>("english")
  const [status, setStatus] = useState<Status>("idle")
  const [problem, setProblem] = useState<Problem | null>(null)
  const [progress, setProgress] = useState<Progress | null>(null)
  const [data, setData] = useState<StudyNotesResponse | null>(null)
  const [stage, setStage] = useState(0)
  const [tab, setTab] = useState<Tab>("notes")
  const [dataLanguage, setDataLanguage] = useState<NoteLanguage>("english")
  const [library, setLibrary] = useState<SavedNotes[]>([])
  const [streak, setStreak] = useState(0)
  const [activeSection, setActiveSection] = useState(-1)

  const playerRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const tabsRef = useRef<HTMLDivElement>(null)

  const show = useCallback(
    (next: StudyNotesResponse, lang: NoteLanguage, openTab: "notes" | "cards" = "notes") => {
      setData(next)
      setDataLanguage(lang)
      setTab(openTab)
      setActiveSection(-1)
      setLibrary(saveToLibrary(next, lang))
      setStatus("ready")
    },
    [],
  )

  // Load the saved shelf, and open a shared link (?v=…&style=…&lang=…). A
  // shared link only reads saved or cached notes; it never spends AI quota
  // until the visitor presses the button.
  useEffect(() => {
    const saved = loadLibrary()
    setLibrary(saved)
    setStreak(loadStreak())

    const params = new URLSearchParams(window.location.search)
    const v = params.get("v")
    if (!v || !/^[a-zA-Z0-9_-]{11}$/.test(v)) return
    const s = params.get("style") ?? ""
    const l = params.get("lang") ?? ""
    const wantStyle = (s in NOTE_STYLES ? s : "detailed") as NoteStyle
    const wantLang = (l in NOTE_LANGUAGES ? l : "english") as NoteLanguage

    setUrl(`https://www.youtube.com/watch?v=${v}`)
    setStyle(wantStyle)
    setLanguage(wantLang)

    const mine = saved.find((x) => x.key === `${v}:${wantStyle}:${wantLang}`)
    if (mine) {
      show(mine.data, wantLang)
      return
    }
    fetch(`/api/study-notes?v=${v}&style=${wantStyle}&language=${wantLang}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => json && show(json as StudyNotesResponse, wantLang))
      .catch(() => {})
  }, [show])

  // Keep the streak on the shelf current after a flashcard session.
  useEffect(() => {
    if (status !== "ready") setStreak(loadStreak())
  }, [status])

  // Rotate the loading message every 9 seconds.
  useEffect(() => {
    if (status !== "loading") return
    setStage(0)
    const t = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 9000)
    return () => clearInterval(t)
  }, [status])

  // Bring the result into view. On small screens a flashcard review skips
  // past the player, straight to the cards.
  useEffect(() => {
    if (status !== "ready") return
    const skipToCards = tab === "cards" && window.innerWidth < 1024
    const target = skipToCards ? tabsRef.current : resultRef.current
    target?.scrollIntoView({ behavior: "smooth", block: "start" })
    // Only when a result first appears, not on every tab switch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault()
      if (!url.trim() || status === "loading") return
      if (!isValidYouTubeUrl(url.trim())) {
        setProblem(notYouTubeProblem)
        setStatus("error")
        return
      }
      setStatus("loading")
      setProblem(null)
      setProgress(null)
      let best = -1
      let drops = 0
      try {
        // A long video can need more than one request. Each carries on from the
        // parts that are saved, so keep going for as long as it is moving.
        for (;;) {
          let done = 0
          let started = false
          let last: StudyNotesEvent | null
          try {
            last = await requestNotes({ url: url.trim(), style, language }, (p) => {
              started = true
              done = p.done
              setProgress(p)
            })
          } catch (err) {
            // The connection dropped partway. The server carries on and saves its
            // work, so ask again after a moment instead of giving up.
            if (err instanceof ProblemError || !(started || best >= 0) || ++drops > 4) throw err
            await new Promise((resolve) => setTimeout(resolve, 5000))
            best = Math.min(best, done - 1)
            continue
          }
          if (last?.type === "result") return show(last.result, language)
          if (last?.type === "problem") throw new ProblemError(last.problem)
          if (done <= best) throw new ProblemError(notFinished)
          best = done
        }
      } catch (err) {
        setProblem(toProblem(err))
        setStatus("error")
      }
    },
    [url, style, language, status, show],
  )

  // Follow along: the embedded player reports its position once we ask it
  // to, and the matching topic gets highlighted.
  useEffect(() => {
    if (status !== "ready" || !data) return
    const times = data.notes.sections.map((s) => s.time)
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== PLAYER_ORIGIN || e.source !== iframeRef.current?.contentWindow) return
      try {
        const time = JSON.parse(e.data)?.info?.currentTime
        if (typeof time !== "number" || time <= 0) return
        let current = -1
        times.forEach((start, i) => {
          if (start != null && start <= time + 0.5) current = i
        })
        setActiveSection(current) // React skips the re-render if unchanged
      } catch {
        // Not a player message.
      }
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [status, data])

  // The player may not be ready at load, so say hello a few times.
  const listenToPlayer = () => {
    let tries = 0
    const hello = () => {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: "listening", id: 1, channel: "widget" }),
        PLAYER_ORIGIN,
      )
      if (++tries < 5) setTimeout(hello, 600)
    }
    hello()
  }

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
    window.history.replaceState(null, "", window.location.pathname)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const copyMarkdown = async () => {
    if (!data) return
    try {
      await navigator.clipboard.writeText(notesToMarkdown(data))
      toast.success("Notes copied as Markdown")
    } catch {
      toast.error("Your browser blocked copying", { description: "Use the Markdown button to download the notes instead." })
    }
  }

  const share = async () => {
    if (!data) return
    const link = `${window.location.origin}${window.location.pathname}?v=${data.video.id}&style=${data.style}&lang=${dataLanguage}`
    try {
      if (navigator.share) {
        await navigator.share({ title: data.notes.title, url: link })
      } else {
        await navigator.clipboard.writeText(link)
        toast.success("Link copied. Share it with your class.")
      }
    } catch (err) {
      // Closing the share sheet isn't an error worth reporting.
      if (!(err instanceof Error && err.name === "AbortError")) toast.error("The link couldn't be shared", { description: "Copy the address of this page's video and send that instead." })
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
              onLoad={listenToPlayer}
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
            <button type="button" onClick={share} className={pill}>
              <Share2 className="w-3.5 h-3.5" /> Share
            </button>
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

          {tab === "notes" && data.notes.sections.length > 0 && (
            <nav aria-label="Contents" className="hidden lg:block rounded-2xl border border-border bg-card p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Contents</p>
              <ol className="space-y-2 max-h-72 overflow-y-auto no-scrollbar">
                {data.notes.sections.map((sec, i) => (
                  <li key={i}>
                    <a
                      href={`#${sectionId(i, sec.title)}`}
                      aria-current={activeSection === i ? "true" : undefined}
                      className={`flex gap-3 text-sm transition-colors hover:text-primary ${
                        activeSection === i ? "font-semibold text-primary" : "text-muted-foreground"
                      }`}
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

        <div className="min-w-0 space-y-4">
          <div ref={tabsRef} className="scroll-mt-24 flex rounded-full border border-border bg-card p-1 print:hidden">
            {(
              [
                { id: "notes", label: "Notes", icon: FileText },
                { id: "cards", label: "Flashcards", icon: Layers },
                { id: "quiz", label: "Quiz", icon: Zap },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-pressed={tab === item.id}
                className={`flex flex-auto items-center justify-center gap-1.5 sm:gap-2 rounded-full px-2 py-2.5 text-sm font-semibold transition-colors ${
                  tab === item.id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </div>
          {tab === "cards" && (
            <div className="print:hidden">
              <Flashcards key={notesKey(data, dataLanguage)} data={data} storageKey={notesKey(data, dataLanguage)} />
            </div>
          )}
          {tab === "quiz" && (
            <div className="print:hidden">
              <Quiz key={notesKey(data, dataLanguage)} data={data} storageKey={notesKey(data, dataLanguage)} />
            </div>
          )}
          {/* Kept mounted so printing always gives the notes. */}
          <div className={tab === "notes" ? "" : "hidden print:block"}>
            <NotesDocument key={notesKey(data, dataLanguage)} data={data} onSeek={seek} activeSection={activeSection} />
          </div>
        </div>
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
            aria-label="YouTube link"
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
            className="inline-flex items-center justify-center gap-2 bg-moss text-moss-foreground rounded-full px-7 py-3.5 text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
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
            <p className="font-serif text-lg text-foreground">
              {!progress ? STAGES[stage] : progress.done < progress.total ? `${progress.done} of ${progress.total} parts finished` : "Joining the parts into one set of notes…"}
            </p>
          </div>
          {progress ? (
            <div aria-hidden className="mt-6 flex gap-1.5">
              {Array.from({ length: progress.total }, (_, i) => (
                <span key={i} className={`h-3 flex-1 rounded-full transition-colors duration-500 ${i < progress.done ? "bg-moss" : "animate-pulse bg-muted"}`} />
              ))}
            </div>
          ) : (
            <div className="mt-6 space-y-3 animate-pulse">
              <div className="h-3 w-2/3 rounded-full bg-muted" />
              <div className="h-3 w-full rounded-full bg-muted" />
              <div className="h-3 w-5/6 rounded-full bg-muted" />
              <div className="h-3 w-1/2 rounded-full bg-muted" />
            </div>
          )}
          <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
            {progress
              ? `This video runs for ${spokenDuration(progress.duration)}, so we watch it in ${progress.total} parts. Expect about ${Math.max(2, Math.ceil(progress.total / 1.75))} minutes. Keep this page open.`
              : "Most lectures take a minute or two."}
          </p>
        </div>
      )}

      {status === "error" && problem && (
        <ErrorPanel problem={problem} onRetry={() => handleSubmit()} retryLabel={problem === notFinished ? "Carry on" : undefined} />
      )}

      {!loading && (
        <Library
          items={library}
          streak={streak}
          onOpen={(item, openTab) => show(item.data, item.language, openTab)}
          onRemove={(key) => setLibrary(removeFromLibrary(key))}
        />
      )}
    </div>
  )
}
