import { NextResponse } from "next/server"
import { Ratelimit } from "@upstash/ratelimit"
import { redis } from "@/lib/services/redisRateLimiter"
import {
  extractYouTubeId,
  isValidYouTubeUrl,
  toCanonicalYouTubeUrl,
} from "@/lib/youtubeUtils/utils"
import { notYouTubeProblem, ProblemError, problemResponse, rateProblem, type Problem } from "@/lib/errors"
import { generateNotes, UnfinishedError, type PartStore } from "@/lib/study-notes/generate-notes"
import {
  NOTE_LANGUAGES,
  NOTE_STYLES,
  type NoteLanguage,
  type NoteStyle,
  type StudyNotes,
  type StudyNotesEvent,
  type StudyNotesResponse,
} from "@/lib/study-notes/types"

export const runtime = "nodejs"
export const maxDuration = 300

const CACHE_TTL_SECONDS = 30 * 24 * 60 * 60
const PART_TTL_SECONDS = 24 * 60 * 60
// Stop a little before Vercel would, so there is always time to answer.
const TIME_BUDGET_MS = 285_000
// Attempts at one video that count as a single request against the limit.
const MAX_ATTEMPTS = 6

const brokenProblem: Problem = {
  kind: "broken",
  title: "Something failed on our side",
  detail: "Your link looks fine. Our server hit a problem before the notes were ready.",
  tips: ["Wait a minute, then try again."],
  retry: true,
  code: "NOTES-SERVER",
}

// Separate from the shared limiter: each request here costs a real model call.
const notesLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(8, "1 h"),
  prefix: "ratelimit:study-notes",
})

const cacheKeyFor = (id: string, style: NoteStyle, language: NoteLanguage) =>
  `study-notes:v1:${id}:${style}:${language}`

// Cache-only read, used by shared links. Never calls the model.
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams
  const id = params.get("v") ?? ""
  const style = params.get("style") ?? ""
  const language = params.get("language") ?? ""
  if (!/^[a-zA-Z0-9_-]{11}$/.test(id) || !(style in NOTE_STYLES) || !(language in NOTE_LANGUAGES)) {
    return NextResponse.json({ error: "Invalid link" }, { status: 400 })
  }
  try {
    const cached = await redis.get<StudyNotesResponse>(
      cacheKeyFor(id, style as NoteStyle, language as NoteLanguage),
    )
    if (cached) return NextResponse.json(cached)
  } catch (err) {
    console.error("STUDY_NOTES_CACHE_READ:", err)
  }
  return NextResponse.json({ error: "No saved notes for that link" }, { status: 404 })
}

const partStore = (cacheKey: string): PartStore => ({
  async get(part) {
    try {
      return await redis.get<StudyNotes>(`${cacheKey}:part:${part}`)
    } catch (err) {
      console.error("STUDY_NOTES_PART_READ:", err)
      return null
    }
  },
  async set(part, notes) {
    try {
      await redis.set(`${cacheKey}:part:${part}`, notes, { ex: PART_TTL_SECONDS })
    } catch (err) {
      console.error("STUDY_NOTES_PART_WRITE:", err)
    }
  },
})

/** Title and channel, or the reason the video can't be used. */
async function lookUp(canonical: string): Promise<{ title: string; channel: string }> {
  const found = { title: "YouTube video", channel: "" }
  let res: Response
  try {
    res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(canonical)}`, { signal: AbortSignal.timeout(8_000) })
    if (res.ok) {
      const data = await res.json()
      if (typeof data.title === "string" && data.title.trim()) found.title = data.title.trim()
      if (typeof data.author_name === "string") found.channel = data.author_name.trim()
    }
  } catch {
    return found // Only used for the title; carry on without it.
  }
  if (res.status === 400 || res.status === 404) {
    throw new ProblemError(
      {
        kind: "link",
        title: "That video doesn't exist any more",
        detail: "YouTube has no video at this address. It may have been deleted, or part of the link is missing.",
        tips: ["Open the link in a new tab to check it.", "Copy it again with YouTube's Share button."],
        code: "NOTES-GONE",
      },
      404,
    )
  }
  if (res.status === 401 || res.status === 403) {
    throw new ProblemError(
      {
        kind: "locked",
        title: "The owner has locked this video",
        detail: "It is either private or not allowed to play outside YouTube. Your notes sit next to the video, so we need both.",
        tips: ["Look for another upload of the same lesson.", "If the video is yours, make it public or unlisted and allow embedding."],
        code: "NOTES-PRIVATE",
      },
      403,
    )
  }
  return found
}

// Answers with one JSON event per line, because a long video takes minutes:
// progress while it works, then either the notes or the problem.
export async function POST(req: Request) {
  const deadline = Date.now() + TIME_BUDGET_MS
  try {
    const body = await req.json().catch(() => ({}))
    const { url } = body as { url?: unknown }

    const style: NoteStyle =
      typeof body.style === "string" && body.style in NOTE_STYLES ? body.style : "detailed"
    const language: NoteLanguage =
      typeof body.language === "string" && body.language in NOTE_LANGUAGES
        ? body.language
        : "english"

    if (typeof url !== "string" || !isValidYouTubeUrl(url)) return problemResponse(notYouTubeProblem, 400)
    const id = extractYouTubeId(url)!
    const canonical = toCanonicalYouTubeUrl(id)

    // 1. Cache — a hit costs nothing, so it doesn't count against the limit.
    const cacheKey = cacheKeyFor(id, style, language)
    try {
      const cached = await redis.get<StudyNotesResponse>(cacheKey)
      if (cached) return NextResponse.json({ type: "result", result: cached } satisfies StudyNotesEvent)
    } catch (err) {
      console.error("STUDY_NOTES_CACHE_READ:", err)
    }

    // 2. Public check, and the title + channel
    const { title, channel } = await lookUp(canonical)

    // 3. Rate limit. Carrying on with the same video isn't a new request.
    const ip = (req.headers.get("x-forwarded-for") ?? "127.0.0.1").split(",")[0].trim()
    const attemptsKey = `${cacheKey}:attempts:${ip}`
    const attempt = await redis.incr(attemptsKey)
    if (attempt === 1) await redis.expire(attemptsKey, 60 * 60)
    if (attempt === 1 || attempt > MAX_ATTEMPTS) {
      const { success, reset } = await notesLimiter.limit(ip)
      if (!success) {
        await redis.del(attemptsKey)
        const minutes = Math.max(1, Math.ceil((reset - Date.now()) / 60_000))
        return problemResponse(rateProblem("new notes to 8 videos an hour", `about ${minutes} minute${minutes === 1 ? "" : "s"}`), 429)
      }
    }

    // 4. Generate, save and return
    const encoder = new TextEncoder()
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (event: StudyNotesEvent) => {
          try {
            controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"))
          } catch {
            // The visitor left. Keep working: the result is saved for when they return.
          }
        }
        // Phones and proxies drop a connection that stays silent.
        const beat = setInterval(() => send({ type: "beat" }), 10_000)
        try {
          send({ type: "beat" })
          const notes = await generateNotes({
            videoUrl: canonical,
            title,
            style,
            language,
            deadline,
            store: partStore(cacheKey),
            onProgress: (progress) => send({ type: "progress", ...progress }),
          })
          const result: StudyNotesResponse = {
            video: { id, title, channel, thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` },
            notes,
            style,
            generatedAt: new Date().toISOString(),
          }
          try {
            await redis.set(cacheKey, result, { ex: CACHE_TTL_SECONDS })
          } catch (err) {
            console.error("STUDY_NOTES_CACHE_WRITE:", err)
          }
          send({ type: "result", result })
        } catch (err) {
          if (err instanceof UnfinishedError) send({ type: "unfinished" })
          else {
            if (!(err instanceof ProblemError)) console.error("STUDY_NOTES_STREAM_ERROR:", err)
            send({ type: "problem", problem: err instanceof ProblemError ? err.problem : brokenProblem })
          }
        } finally {
          clearInterval(beat)
          try {
            controller.close()
          } catch {}
        }
      },
    })
    return new Response(stream, {
      headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform" },
    })
  } catch (err) {
    if (err instanceof ProblemError) return problemResponse(err.problem, err.status)
    console.error("STUDY_NOTES_ROUTE_ERROR:", err)
    return problemResponse(brokenProblem, 500)
  }
}
