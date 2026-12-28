// All AI code for Study Notes lives here. Gemini watches the YouTube video
// itself (no caption scraping — YouTube blocks caption requests from Vercel
// IPs). To switch provider later, only `callModel` needs to change.

//
// Gemini's free tier reads 250,000 tokens a minute with each model, about 90
// minutes of video. Longer ones are cut into parts, watched a few at a time by
// both models, and then joined. Finished parts are
// handed to `store`, so another attempt only does what is still missing.

import { ProblemError, spokenDuration, type Problem } from "@/lib/errors"
import type { NoteLanguage, NoteLevel, NoteStyle, StudyNotes } from "./types"

/** Ran out of time with some parts finished. Asking again carries on from there. */
export class UnfinishedError extends Error {}

const PRIMARY_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash"
const FALLBACK_MODEL = "gemini-3.5-flash-lite"

const LONG_VIDEO_SECONDS = 75 * 60
const PART_SECONDS = 60 * 60
const MAX_VIDEO_SECONDS = 12 * 60 * 60
const PARTS_AT_ONCE = 4 // Two for each model fill the free minute.
// Gemini counts 32 tokens for each second of sound.
const AUDIO_TOKENS_PER_SECOND = 32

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

// One hour out of a longer video. The joined notes add these up.
const PART_GUIDE: Record<NoteStyle, string> = {
  concise: "Style: CONCISE. 2-3 sections, 3-4 bullets each. 2-3 key takeaways, 3-4 key terms, 1-2 'remember' items, 2-3 revision questions. Leave examples out.",
  detailed: "Style: DETAILED. 3-5 sections with 4-7 bullets each, with a short worked example where the video gives one. 3-4 key takeaways, 4-6 key terms, 2-3 'remember' items, 3-4 revision questions.",
  exam: "Style: EXAM PREP. Focus on what is examinable. 3-4 sections, 3-6 bullets each. 3-4 key takeaways, 5-8 key terms, 2-4 'remember' items, common mistakes, and 4-5 revision questions.",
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

// Joining keeps every section as it is, so the model only writes the rest.
const { sections: _sections, ...JOINED_PROPERTIES } = NOTES_SCHEMA.properties
const JOINED_SCHEMA = {
  type: "object",
  properties: JOINED_PROPERTIES,
  required: NOTES_SCHEMA.required.filter((key) => key !== "sections"),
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
    /** How long Gemini asked us to wait, in milliseconds. */
    public wait?: number,
    public dailyLimit = false,
  ) {
    super(message)
  }
}

interface GeminiErrorBody {
  error?: { message?: string; details?: { retryDelay?: string; violations?: { quotaId?: string }[] }[] }
}

interface Ask {
  prompt: string
  schema: object
  /** Leave out for a text-only request. */
  video?: { url: string; start?: number; end?: number }
}

const videoPart = ({ url, start, end }: NonNullable<Ask["video"]>, fps: number) => ({
  fileData: { fileUri: url },
  videoMetadata: { fps, ...(end ? { startOffset: `${start ?? 0}s`, endOffset: `${end}s` } : {}) },
})

const FPS = 0.2
const PART_FPS = 0.1

async function callGemini<T>(model: string, method: string, body: object, timeout: number): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new ProblemError(problems.notConfigured, 503)

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(Math.max(1000, timeout)),
  })
  if (!res.ok) {
    const { error }: GeminiErrorBody = await res.json().catch(() => ({}))
    const delay = parseFloat(error?.details?.find((d) => d.retryDelay)?.retryDelay ?? "")
    throw new GeminiHttpError(
      res.status,
      error?.message || `Gemini returned ${res.status}`,
      Number.isFinite(delay) ? delay * 1000 : undefined,
      delay > 600 || !!error?.details?.some((d) => d.violations?.some((v) => v.quotaId?.includes("PerDay"))),
    )
  }
  return (await res.json()) as T
}

/** The video's length in seconds, or null when it can't be told. Costs nothing and takes about a second. */
async function measureVideo(url: string): Promise<number | null> {
  try {
    const count = await callGemini<{ promptTokensDetails?: { modality: string; tokenCount: number }[] }>(
      PRIMARY_MODEL,
      "countTokens",
      { contents: [{ role: "user", parts: [videoPart({ url }, FPS)] }] },
      20_000,
    )
    const audio = count.promptTokensDetails?.find((d) => d.modality === "AUDIO")?.tokenCount
    return audio ? Math.round(audio / AUDIO_TOKENS_PER_SECOND) : null
  } catch (err) {
    if (isUnavailable(err)) throw new ProblemError(problems.unavailable, 422)
    console.error("STUDY_NOTES_MEASURE:", err)
    return null
  }
}

const isTimeout = (err: unknown) => err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")
const isUnavailable = (err: unknown) =>
  err instanceof GeminiHttpError && (err.status === 403 || /private|unavailable|permission|not found|cannot access/i.test(err.message)) && err.status < 500 && err.status !== 429

async function ask(model: string, { prompt, schema, video }: Ask, timeout: number): Promise<unknown> {
  const isPart = !!video?.end
  const response = await callGemini<GeminiResponse>(
    model,
    "generateContent",
    {
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [...(video ? [videoPart(video, isPart ? PART_FPS : FPS)] : []), { text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 32768,
        mediaResolution: "MEDIA_RESOLUTION_LOW",
        responseMimeType: "application/json",
        responseJsonSchema: schema,
        // Without time to think, the lighter model only writes up the first minutes.
        ...(model === FALLBACK_MODEL ? { thinkingConfig: { thinkingLevel: "high" } } : isPart || !video ? { thinkingConfig: { thinkingLevel: "low" } } : {}),
      },
    },
    timeout,
  )

  const candidate = response.candidates?.[0]
  const text = (candidate?.content?.parts ?? [])
    .filter((p) => !p.thought && typeof p.text === "string")
    .map((p) => p.text)
    .join("")
  try {
    return JSON.parse(text)
  } catch {
    throw new ProblemError(candidate?.finishReason === "MAX_TOKENS" ? problems.tooMuch : problems.unreadable, 502)
  }
}

// When each model may be asked again. Shared by every request on this server,
// because they all spend the same allowance.
const readyAt = new Map<string, number>()
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** How long to leave a model alone after this error, or null when trying again is pointless. */
function pauseAfter(err: unknown): number | null {
  if (isTimeout(err)) return 30_000
  if (err instanceof ProblemError) return err.problem.code === problems.unreadable.code ? 1_000 : null
  if (err instanceof TypeError) return 3_000 // The connection dropped.
  if (!(err instanceof GeminiHttpError)) return null
  if (err.dailyLimit || err.status === 404) return 30 * 60_000
  if (err.status === 429) return (err.wait ?? 30_000) + 1_000
  return err.status >= 500 ? 12_000 : null
}

// Asks whichever model is free, waiting when both are resting, until the
// deadline. `models` is in order of preference.
async function askAnyModel(request: Ask, deadline: number, models = [PRIMARY_MODEL, FALLBACK_MODEL]): Promise<unknown> {
  let last: unknown
  for (;;) {
    const left = deadline - Date.now()
    const ready = (model: string) => readyAt.get(model) ?? 0
    const wait = Math.min(...models.map(ready)) - Date.now()
    if (left < 10_000 || wait > left - 20_000) {
      if (last) throw last
      throw new GeminiHttpError(429, "Every model is resting")
    }
    if (wait > 0) {
      await sleep(wait + Math.random() * 500)
      continue
    }
    const model = models.find((m) => ready(m) <= Date.now())!
    try {
      // Keep enough time back for the lighter model, which is much quicker.
      return await ask(model, request, model === FALLBACK_MODEL ? left : Math.max(left - 60_000, left / 2))
    } catch (err) {
      const pause = pauseAfter(err)
      console.error(`STUDY_NOTES_MODEL (${model}):`, err instanceof Error ? err.message.slice(0, 160) : err)
      if (pause === null) throw err
      last = err
      readyAt.set(model, Math.max(ready(model), Date.now() + pause))
    }
  }
}

// --- What visitors are told ----------------------------------------------

const problems = {
  notConfigured: {
    kind: "broken",
    title: "Study Notes is switched off",
    detail: "The note-taking service isn't connected on our side at the moment. Nothing is wrong with your link.",
    code: "NOTES-SETUP",
  },
  unavailable: {
    kind: "locked",
    title: "We can't open that video",
    detail: "YouTube didn't let us watch it. It may be private, members only, age-restricted or blocked in some countries.",
    tips: ["Open the link in a private browser window. If it asks you to sign in, we can't see it either.", "Look for another upload of the same lesson."],
    code: "NOTES-LOCKED",
  },
  tooMuch: {
    kind: "long",
    title: "There was too much to write down",
    detail: "The video covers so much that the notes ran out of room before they were finished.",
    tips: ["Choose the Concise style and create the notes again."],
    retry: true,
    code: "NOTES-FULL",
  },
  unreadable: {
    kind: "broken",
    title: "The notes came back scrambled",
    detail: "The AI finished, but its answer wasn't in a form we could turn into notes. This happens now and then, and a second try usually works.",
    retry: true,
    code: "NOTES-FORMAT",
  },
  slow: {
    kind: "busy",
    title: "This one is taking too long",
    detail: "The AI was still watching when our time limit ran out. It may be busy right now.",
    tips: ["Wait a minute, then try again."],
    retry: true,
    code: "NOTES-SLOW",
  },
  busy: {
    kind: "busy",
    title: "The note-taker is very busy",
    detail: "Many people are using the AI service at this moment, and it asked us to wait.",
    tips: ["Give it two or three minutes, then try again."],
    retry: true,
    code: "NOTES-BUSY",
  },
  usedUp: {
    kind: "busy",
    title: "Today's notes are all used up",
    detail: "The AI service gives us a set amount each day so this tool can stay free, and today's is gone.",
    tips: ["It fills up again late every morning, East Africa Time.", "Notes you already made are still on your shelf below."],
    code: "NOTES-DAILY",
  },
  nothing: {
    kind: "empty",
    title: "We found nothing to study here",
    detail: "Study Notes needs someone explaining something. This video seems to be mostly music, scenery or silence.",
    tips: ["Try a lecture, tutorial, talk or documentary."],
    code: "NOTES-EMPTY",
  },
  failed: {
    kind: "broken",
    title: "The notes didn't get finished",
    detail: "The AI service stopped with an error while working on this video. Your link looks fine.",
    tips: ["Try again in a minute.", "If it fails twice, another upload of the same lesson may work."],
    retry: true,
    code: "NOTES-AI",
  },
} satisfies Record<string, Problem>

const tooLong = (seconds: number | null): Problem => ({
  kind: "long",
  title: "That video is longer than we can manage",
  detail: `${seconds ? `It runs for ${spokenDuration(seconds)}. ` : ""}We can take notes on videos up to ${spokenDuration(MAX_VIDEO_SECONDS)} long.`,
  tips: ["Look for the same course split into separate lessons.", "Many long courses have a playlist version. Paste one lesson at a time."],
  code: "NOTES-LONG",
})

function toProblemError(err: unknown): Error {
  if (err instanceof ProblemError || err instanceof UnfinishedError) return err
  if (isTimeout(err)) return new ProblemError(problems.slow, 504)
  if (isUnavailable(err)) return new ProblemError(problems.unavailable, 422)
  if (err instanceof GeminiHttpError) {
    if (err.dailyLimit) return new ProblemError(problems.usedUp, 429)
    if (err.status === 429 || err.status === 503) return new ProblemError(problems.busy, 503)
    if (err.status === 400 && /token/i.test(err.message)) return new ProblemError(tooLong(null), 413)
  }
  console.error("STUDY_NOTES_ERROR:", err)
  return new ProblemError(problems.failed, 502)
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

function normalise(raw: unknown, fallbackTitle: string, allowEmpty = false): StudyNotes {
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
  if (!allowEmpty && !overview && sections.length === 0) {
    throw new ProblemError(problems.nothing, 422)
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

// --- Long videos ---------------------------------------------------------

/** Where finished parts are kept between attempts. */
export interface PartStore {
  get(part: string): Promise<StudyNotes | null>
  set(part: string, notes: StudyNotes): Promise<void>
}

// Times come back counted from the start of the part, except that the lighter
// model sometimes counts from the start of the video. A part never begins
// before its own length has passed, so the two can't be confused.
export function placeInVideo(notes: StudyNotes, start: number, end: number): StudyNotes {
  const place = (t: number | null) => {
    if (t == null) return null
    const placed = t >= start ? t : t + start
    return placed <= end ? placed : null
  }
  return {
    ...notes,
    sections: notes.sections.map((sec) => ({ ...sec, time: place(sec.time), points: sec.points.map((p) => ({ ...p, time: place(p.time) })) })),
    remember: notes.remember.map((x) => ({ ...x, time: place(x.time) })),
  }
}

/** How far into the part the notes reach, from 0 to 1. */
export function reach(notes: StudyNotes, start: number, end: number): number {
  const times = notes.sections.flatMap((sec) => [sec.time, ...sec.points.map((p) => p.time)]).filter((t): t is number => t != null)
  return times.length ? (Math.max(...times) - start) / (end - start) : 0
}

const coverAll = (seconds: number) =>
  `It lasts ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}. Cover it evenly from beginning to end: the final section must teach what is shown near the end.`

const clock = (t: number | null) =>
  t == null ? "" : [Math.floor(t / 3600), Math.floor((t % 3600) / 60), t % 60].map((n) => String(n).padStart(2, "0")).join(":")

async function joinParts(parts: StudyNotes[], opts: Options): Promise<StudyNotes> {
  const sections = parts.flatMap((p) => p.sections)
  if (sections.length === 0) throw new ProblemError(problems.nothing, 422)
  const digest = parts.map(({ sections, remember, ...rest }, i) => ({
    part: i + 1,
    ...rest,
    topics: sections.map((sec) => ({ title: sec.title, summary: sec.summary })),
    remember: remember.map((x) => ({ text: x.text, timestamp: clock(x.time) })),
  }))
  const prompt = [
    `Video title: ${opts.title}`,
    "Below are study notes for each part of one long video, in order. Write the notes that cover the whole video: one title, subject, level and an overview of the full course, then the most important items chosen from all parts. Merge duplicates, cover every part, copy timestamps exactly and add nothing that is not in the notes.",
    "Give 6-10 key takeaways, 12-20 key terms, 6-10 'remember' items, up to 8 common mistakes and 10-15 revision questions.",
    LANGUAGE_GUIDE[opts.language],
    JSON.stringify(digest),
  ].join("\n")
  const raw = await askAnyModel({ prompt, schema: JOINED_SCHEMA }, opts.deadline)
  return { ...normalise(raw, opts.title, true), sections }
}

async function notesForLongVideo(duration: number, opts: Options): Promise<StudyNotes> {
  const count = Math.ceil(duration / PART_SECONDS)
  const length = Math.ceil(duration / count)
  const parts = await Promise.all(Array.from({ length: count }, (_, i) => opts.store.get(`${i + 1}of${count}`)))
  const report = () => opts.onProgress({ done: parts.filter(Boolean).length, total: count, duration })
  report()

  const promptFor = (seconds: number) => [
    `Video title: ${opts.title}`,
    PART_GUIDE[opts.style],
    LANGUAGE_GUIDE[opts.language],
    "This clip is one part of a longer video. Watch the whole clip, then write its study notes as JSON matching the schema.",
    "Every timestamp is MM:SS counted from the start of this clip, so the clip begins at 00:00.",
    coverAll(seconds),
  ].join("\n")

  let failure: unknown
  const short = new Map<number, StudyNotes>()
  const waiting = parts.flatMap((p, i) => (p ? [] : [i]))
  const worker = async () => {
    for (let i = waiting.shift(); i !== undefined; i = waiting.shift()) {
      // Leave time to join the parts; what is left waits for the next attempt.
      const deadline = opts.deadline - 45_000
      if (deadline - Date.now() < 30_000) return
      const start = i * length
      const end = Math.min(start + length, duration)
      try {
        const raw = await askAnyModel(
          { prompt: promptFor(end - start), schema: NOTES_SCHEMA, video: { url: opts.videoUrl, start, end } },
          deadline,
          i % 2 ? [FALLBACK_MODEL, PRIMARY_MODEL] : undefined,
        )
        const notes = placeInVideo(normalise(raw, opts.title, true), start, end)
        // Notes that stop early get one more go, and the fuller version wins.
        const earlier = short.get(i)
        if (!earlier && reach(notes, start, end) < 0.6 && deadline - Date.now() > 90_000) {
          short.set(i, notes)
          waiting.push(i)
          continue
        }
        parts[i] = earlier && reach(earlier, start, end) > reach(notes, start, end) ? earlier : notes
        await opts.store.set(`${i + 1}of${count}`, parts[i]!)
        report()
      } catch (err) {
        console.error(`STUDY_NOTES_PART ${i + 1}/${count}:`, err instanceof Error ? err.message : err)
        failure = err
      }
    }
  }
  await Promise.all(Array.from({ length: PARTS_AT_ONCE }, worker))

  short.forEach((notes, i) => (parts[i] ??= notes))
  if (parts.every((p) => p === null)) throw failure ?? new UnfinishedError()
  if (parts.some((p) => p === null)) throw new UnfinishedError()
  if (opts.deadline - Date.now() < 30_000) throw new UnfinishedError()
  try {
    return await joinParts(parts as StudyNotes[], opts)
  } catch (err) {
    if (err instanceof ProblemError && err.problem.code === problems.nothing.code) throw err
    console.error("STUDY_NOTES_JOIN:", err instanceof Error ? err.message : err)
    throw new UnfinishedError() // Every part is saved, so only this step is repeated.
  }
}

// --- Public entry point --------------------------------------------------

export interface Progress {
  done: number
  total: number
  duration: number
}

interface Options {
  videoUrl: string
  title: string
  style: NoteStyle
  language: NoteLanguage
  /** When the answer has to be ready, as a Date.now() value. */
  deadline: number
  store: PartStore
  /** Only called for long videos. */
  onProgress: (progress: Progress) => void
}

export async function generateNotes(opts: Options): Promise<StudyNotes> {
  try {
    const duration = await measureVideo(opts.videoUrl)
    if (duration && duration > MAX_VIDEO_SECONDS) throw new ProblemError(tooLong(duration), 413)
    if (duration && duration > LONG_VIDEO_SECONDS) return await notesForLongVideo(duration, opts)

    const prompt = [
      `Video title: ${opts.title}`,
      STYLE_GUIDE[opts.style],
      LANGUAGE_GUIDE[opts.language],
      "Watch the whole video, then write the study notes as JSON matching the schema.",
      ...(duration ? [coverAll(duration)] : []),
    ].join("\n")
    const raw = await askAnyModel({ prompt, schema: NOTES_SCHEMA, video: { url: opts.videoUrl } }, opts.deadline)
    return normalise(raw, opts.title)
  } catch (err) {
    throw toProblemError(err)
  }
}
