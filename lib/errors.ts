// What went wrong, in words a visitor can act on. The API routes send this and
// <ErrorPanel> draws it, so every problem on the site is explained the same way.

export type ErrorKind = "link" | "locked" | "long" | "busy" | "offline" | "file" | "empty" | "broken"

export interface Problem {
  /** Picks the drawing. */
  kind: ErrorKind
  title: string
  detail: string
  /** What the visitor can do about it, most useful first. */
  tips?: string[]
  /** Whether trying the same thing again could help. */
  retry?: boolean
  /** Short reference a visitor can send us. */
  code: string
}

export class ProblemError extends Error {
  constructor(
    public problem: Problem,
    public status = 500,
  ) {
    super(problem.title)
    this.name = "ProblemError"
  }
}

export const problemResponse = (problem: Problem, status: number, headers?: HeadersInit) =>
  Response.json({ error: problem.detail, problem }, { status, headers })

/** The problem inside a failed API answer, or `fallback` when it holds none. */
export function readProblem(body: unknown, fallback: Problem): Problem {
  const problem = (body as { problem?: Problem } | null)?.problem
  return problem?.title && problem.detail ? problem : fallback
}

/** For a request that never got an answer. */
export function connectionProblem(): Problem {
  const offline = typeof navigator !== "undefined" && !navigator.onLine
  return {
    kind: "offline",
    title: offline ? "You're offline" : "We lost the connection",
    detail: offline
      ? "Your device isn't connected to the internet right now, so your request never left it."
      : "Your request didn't get an answer from our server. This is usually a weak or changing connection.",
    tips: ["Check your Wi-Fi or mobile data.", "Then press Try again. What you entered is still here."],
    retry: true,
    code: offline ? "NET-OFFLINE" : "NET-LOST",
  }
}

/** The problem carried by a thrown error; anything else came from the connection. */
export const toProblem = (err: unknown): Problem => (err instanceof ProblemError ? err.problem : connectionProblem())

export const rateProblem = (what: string, wait: string): Problem => ({
  kind: "busy",
  title: "That's a lot in a short time",
  detail: `To keep this tool free for everyone, we limit ${what}. You can go again in ${wait}.`,
  code: "RATE-LIMIT",
})

export const notYouTubeProblem: Problem = {
  kind: "link",
  title: "That isn't a YouTube video link",
  detail: "We couldn't find a video in what you pasted. Channel, playlist and search pages don't work, only a single video.",
  tips: ["Open the video on YouTube, tap Share, then Copy link.", "It should look like youtube.com/watch?v=… or youtu.be/…"],
  code: "LINK-YOUTUBE",
}

/** 22447 -> "6 h 14 min", with spaces that keep a number and its unit on one line. */
export function spokenDuration(seconds: number): string {
  const minutes = Math.max(1, Math.round(seconds / 60))
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h && `${h}\u00a0h`, m && `${m}\u00a0min`].filter(Boolean).join(" ")
}

// --- Files chosen in the browser tools ------------------------------------

const article = (what: string) => (/^[aeiou]/i.test(what) ? "an" : "a")

export const wrongFileProblem = (file: File, what: string, accepted: string): Problem => ({
  kind: "file",
  title: `That isn't ${article(what)} ${what}`,
  detail: `“${file.name}” is a different kind of file. This tool works with ${accepted}.`,
  tips: ["Choose another file. The first one never left your device."],
  code: "FILE-TYPE",
})

export const bigFileProblem = (file: File, size: string, limit: string, tip: string): Problem => ({
  kind: "long",
  title: "That file is too big",
  detail: `“${file.name}” is ${size}. Your browser does all the work here, and above ${limit} it can run out of memory.`,
  tips: [tip],
  code: "FILE-SIZE",
})

export const damagedFileProblem = (file: File, what: string, tip: string): Problem => ({
  kind: "file",
  title: `We couldn't open that ${what}`,
  detail: `“${file.name}” looks like the right kind of file, but your browser couldn't read what is inside. It may be damaged, or only partly downloaded.`,
  tips: ["Check that it opens on your device.", tip],
  code: "FILE-READ",
})

// --- TikTok downloader ----------------------------------------------------

export const notTikTokProblem: Problem = {
  kind: "link",
  title: "That isn't a TikTok link",
  detail: "We couldn't find a TikTok video in what you pasted.",
  tips: ["In TikTok, tap Share on the video, then Copy link.", "It should start with tiktok.com, vm.tiktok.com or vt.tiktok.com."],
  code: "LINK-TIKTOK",
}

export const saverDownProblem: Problem = {
  kind: "busy",
  title: "The downloader isn't answering",
  detail: "The service that fetches TikTok videos is slow or down right now. Your link looks fine.",
  tips: ["Wait a minute, then try again."],
  retry: true,
  code: "TIKTOK-DOWN",
}

// --- Forms ----------------------------------------------------------------

export const notSentProblem: Problem = {
  kind: "broken",
  title: "Your message didn't go out",
  detail: "Something failed on our side. Everything you wrote is still in the form.",
  tips: ["Try again in a minute, or send it to us on WhatsApp."],
  retry: true,
  code: "CONTACT-SEND",
}

// The blog and newsletter are in Swahili.
export const newsletterProblem: Problem = {
  kind: "broken",
  title: "Imeshindikana kwa sasa",
  detail: "Kuna tatizo upande wetu. Hujakosea kitu.",
  tips: ["Subiri dakika moja, kisha jaribu tena."],
  retry: true,
  code: "JARIDA-SEVA",
}

export const newsletterOfflineProblem: Problem = {
  kind: "offline",
  title: "Mtandao umekatika",
  detail: "Ombi lako halikutufikia.",
  tips: ["Angalia Wi-Fi au data yako, kisha jaribu tena."],
  retry: true,
  code: "JARIDA-MTANDAO",
}
