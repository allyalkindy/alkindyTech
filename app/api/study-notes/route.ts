import { NextResponse } from "next/server"
import { Ratelimit } from "@upstash/ratelimit"
import { redis } from "@/lib/services/redisRateLimiter"
import {
  extractYouTubeId,
  isValidYouTubeUrl,
  toCanonicalYouTubeUrl,
} from "@/lib/youtubeUtils/utils"
import { generateNotes, NotesError } from "@/lib/study-notes/generate-notes"
import {
  NOTE_LANGUAGES,
  NOTE_STYLES,
  type NoteLanguage,
  type NoteStyle,
  type StudyNotesResponse,
} from "@/lib/study-notes/types"

export const runtime = "nodejs"
export const maxDuration = 300

const CACHE_TTL_SECONDS = 30 * 24 * 60 * 60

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

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const { url } = body as { url?: unknown }

    const style: NoteStyle =
      typeof body.style === "string" && body.style in NOTE_STYLES ? body.style : "detailed"
    const language: NoteLanguage =
      typeof body.language === "string" && body.language in NOTE_LANGUAGES
        ? body.language
        : "english"

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "A YouTube URL is required" }, { status: 400 })
    }
    if (!isValidYouTubeUrl(url)) {
      return NextResponse.json({ error: "That doesn't look like a YouTube link" }, { status: 400 })
    }
    const id = extractYouTubeId(url)!
    const canonical = toCanonicalYouTubeUrl(id)

    // 1. Cache — a hit costs nothing, so it doesn't count against the limit.
    const cacheKey = cacheKeyFor(id, style, language)
    try {
      const cached = await redis.get<StudyNotesResponse>(cacheKey)
      if (cached) return NextResponse.json(cached)
    } catch (err) {
      console.error("STUDY_NOTES_CACHE_READ:", err)
    }

    // 2. Rate limit
    const ip = (req.headers.get("x-forwarded-for") ?? "127.0.0.1").split(",")[0].trim()
    const { success, reset } = await notesLimiter.limit(ip)
    if (!success) {
      const minutes = Math.max(1, Math.ceil((reset - Date.now()) / 60_000))
      return NextResponse.json(
        {
          error: `You've reached the hourly limit for new notes. Try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`,
        },
        { status: 429 },
      )
    }

    // 3. Public/embeddable check, and grab the title + channel
    let title = "YouTube video"
    let channel = ""
    try {
      const oembed = await fetch(
        `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(canonical)}`,
        { signal: AbortSignal.timeout(8_000) },
      )
      if ([401, 403, 404].includes(oembed.status)) {
        return NextResponse.json(
          { error: "That video is private, removed, or doesn't allow embedding." },
          { status: 404 },
        )
      }
      if (oembed.ok) {
        const data = await oembed.json()
        if (typeof data.title === "string" && data.title.trim()) title = data.title.trim()
        if (typeof data.author_name === "string") channel = data.author_name.trim()
      }
    } catch {
      // oEmbed is best-effort; carry on with the generic title.
    }

    // 4. Generate
    const notes = await generateNotes({ videoUrl: canonical, title, style, language })

    // 5. Save + return
    const result: StudyNotesResponse = {
      video: {
        id,
        title,
        channel,
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      },
      notes,
      style,
      generatedAt: new Date().toISOString(),
    }
    try {
      await redis.set(cacheKey, result, { ex: CACHE_TTL_SECONDS })
    } catch (err) {
      console.error("STUDY_NOTES_CACHE_WRITE:", err)
    }
    return NextResponse.json(result)
  } catch (err) {
    if (err instanceof NotesError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    console.error("STUDY_NOTES_ROUTE_ERROR:", err)
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 })
  }
}
