"use client"

import { useState } from "react"
import { AlertTriangle, Bookmark, ChevronDown, Play } from "lucide-react"
import { NOTE_STYLES, type StudyNotesResponse } from "@/lib/study-notes/types"
import { formatTimestamp, sectionId } from "./utils"

interface Props {
  data: StudyNotesResponse
  onSeek: (seconds: number) => void
  /** Index of the section the video is playing, or -1. */
  activeSection: number
}

function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`text-xs font-bold uppercase tracking-widest text-muted-foreground ${className}`}>
      {children}
    </p>
  )
}

function TimestampChip({ time, onSeek }: { time: number | null; onSeek: (s: number) => void }) {
  if (time == null) return null
  return (
    <button
      type="button"
      onClick={() => onSeek(time)}
      title="Jump to this moment in the video"
      className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary/60 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground hover:border-primary/40 hover:bg-primary/10 hover:text-primary transition-colors print:hidden"
    >
      <Play className="w-2.5 h-2.5 fill-current" />
      {formatTimestamp(time)}
    </button>
  )
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-5">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="font-serif text-2xl sm:text-3xl text-foreground mt-1">{title}</h2>
    </div>
  )
}

export function NotesDocument({ data, onSeek, activeSection }: Props) {
  const { notes, video, style } = data
  const [open, setOpen] = useState<Set<number>>(new Set())
  const allOpen = notes.revisionQuestions.length > 0 && open.size === notes.revisionQuestions.length

  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })

  return (
    <article className="rounded-2xl border border-border bg-card shadow-professional p-6 sm:p-10 space-y-12 print:border-0 print:shadow-none print:p-0">
      {/* Header */}
      <header>
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">{notes.subject}</span>
          <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
            {notes.level}
          </span>
          <span className="rounded-full bg-moss/10 px-2.5 py-0.5 text-[11px] font-semibold text-moss">
            {NOTE_STYLES[style].label}
          </span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-foreground">{notes.title}</h1>
        {notes.overview && (
          <p className="mt-5 text-lg leading-relaxed text-foreground/85">{notes.overview}</p>
        )}
      </header>

      {/* Key takeaways */}
      {notes.keyTakeaways.length > 0 && (
        <section>
          <SectionHeading eyebrow="If you remember nothing else" title="Key takeaways" />
          <ol className="space-y-3">
            {notes.keyTakeaways.map((t, i) => (
              <li key={i} className="flex gap-4 rounded-xl bg-moss/10 px-4 py-3.5">
                <span className="font-serif italic text-2xl leading-none text-moss shrink-0 w-6">{i + 1}</span>
                <span className="text-[15px] leading-relaxed text-foreground">{t}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Topic by topic */}
      {notes.sections.length > 0 && (
        <section className="space-y-10">
          <SectionHeading eyebrow="Topic by topic" title="Notes" />
          {notes.sections.map((sec, i) => (
            <div
              key={i}
              id={sectionId(i, sec.title)}
              className={`-m-3 rounded-2xl p-3 scroll-mt-28 transition-colors duration-500 print:break-inside-avoid print:bg-transparent ${
                i === activeSection ? "bg-primary/[0.07]" : ""
              }`}
            >
              <div className="flex items-start gap-4">
                <span className="font-serif italic text-3xl leading-none text-primary/70 shrink-0 pt-1">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="font-serif text-xl sm:text-2xl text-foreground">{sec.title}</h3>
                    <TimestampChip time={sec.time} onSeek={onSeek} />
                    {i === activeSection && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-primary-foreground print:hidden">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
                        Playing now
                      </span>
                    )}
                  </div>
                  {sec.summary && (
                    <p className="mt-2 italic text-muted-foreground leading-relaxed">{sec.summary}</p>
                  )}
                  <ul className="mt-4 space-y-2.5">
                    {sec.points.map((p, j) => (
                      <li key={j} className="flex gap-3 items-start">
                        <span
                          className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${
                            p.important ? "bg-primary" : "bg-muted-foreground/40"
                          }`}
                        />
                        <span
                          className={`text-[15px] leading-relaxed ${
                            p.important ? "font-medium text-foreground" : "text-foreground/85"
                          }`}
                        >
                          {p.text}
                          {p.important && (
                            <span className="ml-2 align-middle rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-primary">
                              KEY
                            </span>
                          )}
                          {p.time != null && (
                            <span className="ml-2 align-middle">
                              <TimestampChip time={p.time} onSeek={onSeek} />
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {sec.example && (
                    <div className="mt-4 border-l-2 border-primary/50 bg-secondary/50 rounded-r-xl px-4 py-3">
                      <Eyebrow className="mb-1">Example</Eyebrow>
                      <p className="text-sm leading-relaxed text-foreground/85">{sec.example}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Remember this */}
      {notes.remember.length > 0 && (
        <section className="rounded-2xl border border-primary/20 bg-primary/[0.06] p-5 sm:p-6 print:break-inside-avoid">
          <Eyebrow className="text-primary">Highlights</Eyebrow>
          <h2 className="font-serif text-2xl text-foreground mt-1 mb-4">Remember this</h2>
          <ul className="space-y-3">
            {notes.remember.map((r, i) => (
              <li key={i} className="flex gap-3 items-start">
                <Bookmark className="w-4 h-4 text-primary shrink-0 mt-1" />
                <span className="text-[15px] leading-relaxed text-foreground">
                  {r.text}
                  {r.time != null && (
                    <span className="ml-2 align-middle">
                      <TimestampChip time={r.time} onSeek={onSeek} />
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Key terms */}
      {notes.keyTerms.length > 0 && (
        <section>
          <SectionHeading eyebrow="Vocabulary" title="Key terms" />
          <dl className="grid sm:grid-cols-2 gap-3">
            {notes.keyTerms.map((t, i) => (
              <div key={i} className="rounded-xl border border-border p-4 print:break-inside-avoid">
                <dt className="font-bold text-foreground text-sm">{t.term}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{t.definition}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Formulas */}
      {notes.formulas.length > 0 && (
        <section>
          <SectionHeading eyebrow="Worth memorising" title="Formulas & rules" />
          <ul className="space-y-3">
            {notes.formulas.map((f, i) => (
              <li
                key={i}
                className="rounded-xl border border-border bg-secondary/40 px-4 py-3 print:break-inside-avoid"
              >
                <code className="font-mono text-sm font-semibold text-foreground">{f.expression}</code>
                {f.meaning && <p className="mt-1 text-sm text-muted-foreground">{f.meaning}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Common mistakes */}
      {notes.commonMistakes.length > 0 && (
        <section>
          <SectionHeading eyebrow="Watch out" title="Common mistakes" />
          <ul className="space-y-3">
            {notes.commonMistakes.map((m, i) => (
              <li key={i} className="flex gap-3 items-start">
                <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-1" />
                <span className="text-[15px] leading-relaxed text-foreground/85">{m}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Revision questions */}
      {notes.revisionQuestions.length > 0 && (
        <section>
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <Eyebrow>Test yourself</Eyebrow>
              <h2 className="font-serif text-2xl sm:text-3xl text-foreground mt-1">Revision questions</h2>
            </div>
            <button
              type="button"
              onClick={() =>
                setOpen(allOpen ? new Set() : new Set(notes.revisionQuestions.map((_, i) => i)))
              }
              className="text-xs font-semibold text-primary hover:underline shrink-0 print:hidden"
            >
              {allOpen ? "Hide all answers" : "Show all answers"}
            </button>
          </div>
          <ol className="space-y-3">
            {notes.revisionQuestions.map((q, i) => {
              const isOpen = open.has(i)
              return (
                <li key={i} className="rounded-xl border border-border print:break-inside-avoid">
                  <button
                    type="button"
                    onClick={() => toggle(i)}
                    aria-expanded={isOpen}
                    className="w-full flex items-start gap-3 text-left px-4 py-3.5"
                  >
                    <span className="font-serif italic text-primary shrink-0">Q{i + 1}</span>
                    <span className="flex-1 text-[15px] font-medium text-foreground leading-relaxed">
                      {q.question}
                    </span>
                    <span className="hidden sm:inline text-xs font-semibold text-muted-foreground shrink-0 mt-0.5 print:hidden">
                      {isOpen ? "Hide answer" : "Show answer"}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-muted-foreground shrink-0 mt-1 transition-transform print:hidden ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    className={`${isOpen ? "block" : "hidden"} print:block border-t border-border bg-secondary/40 px-4 py-3 pl-12 text-sm leading-relaxed text-foreground/85`}
                  >
                    {q.answer}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      <footer className="border-t border-border pt-6 text-xs text-muted-foreground leading-relaxed">
        Notes generated by AI from &ldquo;{video.title}&rdquo;. Check key facts against the video before an exam.
      </footer>
    </article>
  )
}
