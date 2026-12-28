import type { Problem } from "@/lib/errors"

export type NoteStyle = "concise" | "detailed" | "exam"

export const NOTE_STYLES: Record<NoteStyle, { label: string; hint: string }> = {
  concise: { label: "Concise", hint: "Fast review, only what matters" },
  detailed: { label: "Detailed", hint: "Full lecture notes with examples" },
  exam: { label: "Exam prep", hint: "Facts, definitions and practice questions" },
}

export type NoteLanguage = "english" | "swahili" | "video"

export const NOTE_LANGUAGES: Record<NoteLanguage, { label: string }> = {
  english: { label: "English" },
  swahili: { label: "Kiswahili" },
  video: { label: "Same as video" },
}

export type NoteLevel = "Beginner" | "Intermediate" | "Advanced"

// Every `time` is a number of seconds from the start of the video.
export interface NoteSection {
  title: string
  time: number | null
  summary: string
  points: { text: string; time: number | null; important: boolean }[]
  example: string | null
}

export interface StudyNotes {
  title: string
  subject: string
  level: NoteLevel
  overview: string
  keyTakeaways: string[]
  sections: NoteSection[]
  keyTerms: { term: string; definition: string }[]
  formulas: { expression: string; meaning: string }[]
  remember: { text: string; time: number | null }[]
  commonMistakes: string[]
  revisionQuestions: { question: string; answer: string }[]
}

export interface VideoMeta {
  id: string
  title: string
  channel: string
  thumbnail: string
}

export interface StudyNotesResponse {
  video: VideoMeta
  notes: StudyNotes
  style: NoteStyle
  generatedAt: string
}

/** One line of the answer from POST /api/study-notes. */
export type StudyNotesEvent =
  | { type: "beat" }
  | { type: "progress"; done: number; total: number; duration: number }
  | { type: "result"; result: StudyNotesResponse }
  | { type: "problem"; problem: Problem }
  /** Out of time, but the finished parts are saved. Send the same request again to carry on. */
  | { type: "unfinished" }
