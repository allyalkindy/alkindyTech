// All AI code for Study Notes lives here. Gemini watches the YouTube video
// itself (no caption scraping — YouTube blocks caption requests from Vercel
// IPs). To switch provider later, only `callModel` needs to change.

import type { NoteLanguage, NoteLevel, NoteStyle, StudyNotes } from "./types"

export class NotesError extends Error {
  status: number
  constructor(message: string, status = 500) {
    super(message)
    this.name = "NotesError"
    this.status = status
  }
}

const PRIMARY_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash"
const FALLBACK_MODEL = "gemini-3.5-flash-lite"
const TIMEOUT_MS = 270_000

const SYSTEM_PROMPT = `You are an expert note-taker and study coach. You watch an educational video and write the study notes that the best student in the class would write: accurate, well organised, and built for revision. You never write a transcript.

Rules:
- Capture ideas, not sentences. Rephrase in clear, plain language. Each bullet is one idea and is short (ideally under 25 words).
- Organise by topic in the order the video teaches it. Section titles name the concept, not "Part 1".
- Keep what a student needs: definitions, key claims, reasons ("why"), steps of a process, comparisons, numbers, formulas, worked examples and the speaker's warnings.
- Drop filler: greetings, sponsor reads, "like and subscribe", repetition, tangents and jokes.
- Mark a point as important only when it is a core concept, a likely exam fact, or something the speaker stresses. Usually 15-25% of points.
- Timestamps use MM:SS (or H:MM:SS past one hour) and point to where that idea is taught in the video. Only give a timestamp you are confident about; otherwise use an empty string.
- Formulas: write them in plain text a student can read (e.g. "v = u + at"). If the video has no formulas or rules, return an empty list.
- Revision questions test understanding, not trivia. Answers are 1-3 sentences.
- Never invent facts that are not in the video. If the speaker makes a clear mistake, note the correct version.
- Write in a calm, professional tone. No emojis, no hype.`

const STYLE_GUIDE: Record<NoteStyle, string> = {
  concise:
    "Style: CONCISE. 3-6 sections, 3-5 bullets each. 4-5 key takeaways, 5-8 key terms, 3-5 'remember' items, 5 revision questions. Leave examples out unless essential.",
  detailed:
    "Style: DETAILED. Cover every concept taught. 4-10 sections with 4-8 bullets each, include a short worked example per section where the video gives one. 5-7 key takeaways, 6-12 key terms, 4-7 'remember' items, 6-8 revision questions.",
  exam: "Style: EXAM PREP. Focus on what is examinable: definitions, facts, formulas, processes and distinctions between similar ideas. 4-8 sections, 3-6 bullets each. 5-7 key takeaways, 8-15 key terms, 5-8 'remember' items, list common mistakes, and 8-12 revision questions that mix recall and application.",
}

const LANGUAGE_GUIDE: Record<NoteLanguage, string> = {
  english: "Write all notes in English, even if the video is in another language.",
  swahili:
    "Write all notes in clear, standard Kiswahili. Keep widely used technical terms in their original form, with a Kiswahili explanation.",
  video: "Write the notes in the main language spoken in the video.",
}

const str = { type: "string" }
const strArray = { type: "array", items: str }

const NOTES_SCHEMA = {
  type: "object",
  properties: {
    title: str,
    subject: str,
    level: { type: "string", enum: ["Beginner", "Intermediate", "Advanced"] },
    overview: str,
    keyTakeaways: strArray,
    sections: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: str,
          timestamp: str,
          summary: str,
          points: {
            type: "array",
            items: {
              type: "object",
              properties: { text: str, timestamp: str, important: { type: "boolean" } },
              required: ["text", "timestamp", "important"],
            },
          },
          example: str,
        },
        required: ["title", "timestamp", "summary", "points", "example"],
      },
    },
    keyTerms: {
      type: "array",
      items: {
        type: "object",
        properties: { term: str, definition: str },
        required: ["term", "definition"],
      },
    },
    formulas: {
      type: "array",
      items: {
        type: "object",
        properties: { expression: str, meaning: str },
        required: ["expression", "meaning"],
      },
    },
    remember: {
      type: "array",
      items: {
        type: "object",
        properties: { text: str, timestamp: str },
        required: ["text", "timestamp"],
      },
    },
    commonMistakes: strArray,
    revisionQuestions: {
      type: "array",
      items: {
        type: "object",
        properties: { question: str, answer: str },
        required: ["question", "answer"],
      },
    },
  },
  required: [
    "title",
    "subject",
    "level",
    "overview",
    "keyTakeaways",
    "sections",
    "keyTerms",
    "formulas",
    "remember",
    "commonMistakes",
    "revisionQuestions",
  ],
}

// --- Provider layer (the only part that knows about Gemini) -------------

interface GeminiPart {
  text?: string
  thought?: boolean
}
interface GeminiResponse {
  candidates?: { content?: { parts?: GeminiPart[] }; finishReason?: string }[]
}

class GeminiHttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

async function requestModel(
  model: string,
  videoUrl: string,
  prompt: string,
  fps: number,
): Promise<GeminiResponse> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new NotesError("Study Notes isn't configured on the server yet.", 500)

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [
          {
            role: "user",
            parts: [
              { fileData: { fileUri: videoUrl }, videoMetadata: { fps } },
              { text: prompt },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 32768,
          mediaResolution: "MEDIA_RESOLUTION_LOW",
          responseMimeType: "application/json",
          responseJsonSchema: NOTES_SCHEMA,
        },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    },
  )

  if (!res.ok) {
    let message = ""
    try {
      const body = await res.json()
      message = body?.error?.message ?? ""
    } catch {
      /* non-JSON error body */
    }
    throw new GeminiHttpError(res.status, message || `Gemini returned ${res.status}`)
  }
  return (await res.json()) as GeminiResponse
}

function isTokenLimitError(err: unknown): boolean {
  return (
    err instanceof GeminiHttpError &&
    err.status === 400 &&
    /token|exceeds/i.test(err.message)
  )
}

// Tries the primary model, then the fallback on 404/5xx.
async function callWithFallback(videoUrl: string, prompt: string, fps: number) {
  try {
    return await requestModel(PRIMARY_MODEL, videoUrl, prompt, fps)
  } catch (err) {
    if (
      err instanceof GeminiHttpError &&
      (err.status === 404 || err.status >= 500) &&
      PRIMARY_MODEL !== FALLBACK_MODEL
    ) {
      console.error(`STUDY_NOTES_PRIMARY_FAILED (${PRIMARY_MODEL}): ${err.status} ${err.message}`)
      return await requestModel(FALLBACK_MODEL, videoUrl, prompt, fps)
    }
    throw err
  }
}

async function callModel(videoUrl: string, prompt: string): Promise<unknown> {
  let response: GeminiResponse
  try {
    try {
      response = await callWithFallback(videoUrl, prompt, 0.2)
    } catch (err) {
      if (!isTokenLimitError(err)) throw err
      // Very long video: sample far fewer frames and retry once.
      try {
        response = await callWithFallback(videoUrl, prompt, 0.05)
      } catch (retryErr) {
        if (isTokenLimitError(retryErr)) {
          throw new NotesError("That video is too long. Try one under about 3 hours.", 413)
        }
        throw retryErr
      }
    }
  } catch (err) {
    throw toFriendlyError(err)
  }

  const candidate = response.candidates?.[0]
  const text = (candidate?.content?.parts ?? [])
    .filter((p) => !p.thought && typeof p.text === "string")
    .map((p) => p.text)
    .join("")

  try {
    return JSON.parse(text)
  } catch {
    if (candidate?.finishReason === "MAX_TOKENS") {
      throw new NotesError(
        "The notes were too long to finish. Try the Concise style for this video.",
        502,
      )
    }
    throw new NotesError("The AI returned notes we couldn't read. Please try again.", 502)
  }
}

function toFriendlyError(err: unknown): NotesError {
  if (err instanceof NotesError) return err
  if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
    return new NotesError("This video took too long to process. Try a shorter video.", 504)
  }
  if (err instanceof GeminiHttpError) {
    if (err.status === 429) {
      return new NotesError("The notes service is busy right now. Try again in a minute.", 429)
    }
    if (/private|unavailable|permission|not found|cannot access/i.test(err.message) || err.status === 403) {
      return new NotesError("Couldn't open that video. Make sure it's public.", 422)
    }
    if (isTokenLimitError(err)) {
      return new NotesError("That video is too long. Try one under about 3 hours.", 413)
    }
  }
  console.error("STUDY_NOTES_ERROR:", err)
  return new NotesError("Couldn't create notes for that video. Please try again.", 502)
}

// --- Normalisation -------------------------------------------------------

// "MM:SS", "H:MM:SS" or a plain number of seconds -> seconds, else null.
export function parseTimestamp(value: unknown): number | null {
  if (typeof value === "number") return isFinite(value) && value >= 0 ? Math.floor(value) : null
  if (typeof value !== "string") return null
  const v = value.trim()
  if (!v) return null
  if (/^\d+(\.\d+)?$/.test(v)) return Math.floor(Number(v))
  const parts = v.split(":")
  if (parts.length < 2 || parts.length > 3 || !parts.every((p) => /^\d+$/.test(p))) return null
  const nums = parts.map(Number)
  if (nums.slice(1).some((n) => n > 59)) return null
  return nums.reduce((acc, n) => acc * 60 + n, 0)
}

const s = (v: unknown): string => (typeof v === "string" ? v.trim() : "")
const arr = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === "object") : []

function normalise(raw: unknown, fallbackTitle: string): StudyNotes {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>

  const sections = arr(r.sections)
    .map((sec) => ({
      title: s(sec.title),
      time: parseTimestamp(sec.timestamp),
      summary: s(sec.summary),
      points: arr(sec.points)
        .map((p) => ({
          text: s(p.text),
          time: parseTimestamp(p.timestamp),
          important: p.important === true,
        }))
        .filter((p) => p.text),
      example: s(sec.example) || null,
    }))
    .filter((sec) => sec.points.length > 0)
    .map((sec, i) => ({ ...sec, title: sec.title || `Topic ${i + 1}` }))

  const overview = s(r.overview)
  if (!overview && sections.length === 0) {
    throw new NotesError("We couldn't find enough teachable content in that video.", 422)
  }

  const levels: NoteLevel[] = ["Beginner", "Intermediate", "Advanced"]
  const level = levels.find((l) => l === s(r.level)) ?? "Intermediate"

  return {
    title: s(r.title) || fallbackTitle,
    subject: s(r.subject) || "Study notes",
    level,
    overview,
    keyTakeaways: (Array.isArray(r.keyTakeaways) ? r.keyTakeaways : []).map(s).filter(Boolean),
    sections,
    keyTerms: arr(r.keyTerms)
      .map((t) => ({ term: s(t.term), definition: s(t.definition) }))
      .filter((t) => t.term && t.definition),
    formulas: arr(r.formulas)
      .map((f) => ({ expression: s(f.expression), meaning: s(f.meaning) }))
      .filter((f) => f.expression),
    remember: arr(r.remember)
      .map((x) => ({ text: s(x.text), time: parseTimestamp(x.timestamp) }))
      .filter((x) => x.text),
    commonMistakes: (Array.isArray(r.commonMistakes) ? r.commonMistakes : []).map(s).filter(Boolean),
    revisionQuestions: arr(r.revisionQuestions)
      .map((q) => ({ question: s(q.question), answer: s(q.answer) }))
      .filter((q) => q.question && q.answer),
  }
}

// --- Public entry point --------------------------------------------------

export async function generateNotes(opts: {
  videoUrl: string
  title: string
  style: NoteStyle
  language: NoteLanguage
}): Promise<StudyNotes> {
  const prompt = [
    `Video title: ${opts.title}`,
    STYLE_GUIDE[opts.style],
    LANGUAGE_GUIDE[opts.language],
    "Watch the whole video, then write the study notes as JSON matching the schema.",
  ].join("\n")

  const raw = await callModel(opts.videoUrl, prompt)
  return normalise(raw, opts.title)
}
