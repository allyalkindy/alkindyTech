// Everything the learner keeps between visits lives in localStorage: saved
// notes, flashcard schedule and study streak. No account needed. Every access
// is guarded, because storage can be full, disabled or hold stale data.

import type { NoteLanguage, StudyNotesResponse } from "@/lib/study-notes/types"

const LIBRARY_KEY = "study-notes:library"
const CARDS_KEY = "study-notes:cards"
const STREAK_KEY = "study-notes:streak"
const BEST_KEY = "study-notes:quiz-best"
const MAX_SAVED = 20
const DAY = 86_400_000

// Leitner boxes: days until a card comes back after each correct answer.
export const INTERVALS = [0, 1, 3, 7, 14, 30]

export interface SavedNotes {
  key: string
  language: NoteLanguage
  savedAt: number
  data: StudyNotesResponse
}

export interface Card {
  id: string
  kind: "Term" | "Question"
  front: string
  back: string
}

export interface CardState {
  box: number
  due: number
}

export type CardStates = Record<string, CardState>

export interface Streak {
  count: number
  last: string
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function notesKey(data: StudyNotesResponse, language: NoteLanguage): string {
  return `${data.video.id}:${data.style}:${language}`
}

// --- Library ---------------------------------------------------------------

export function loadLibrary(): SavedNotes[] {
  const list = read<SavedNotes[]>(LIBRARY_KEY, [])
  return Array.isArray(list) ? list.filter((s) => s?.data?.notes && s.data.video) : []
}

export function saveToLibrary(data: StudyNotesResponse, language: NoteLanguage): SavedNotes[] {
  const key = notesKey(data, language)
  let list = [
    { key, language, savedAt: Date.now(), data },
    ...loadLibrary().filter((s) => s.key !== key),
  ].slice(0, MAX_SAVED)
  // If storage is full, drop the oldest entries until it fits.
  while (list.length && !write(LIBRARY_KEY, list)) list = list.slice(0, -1)
  return list
}

export function removeFromLibrary(key: string): SavedNotes[] {
  const list = loadLibrary().filter((s) => s.key !== key)
  write(LIBRARY_KEY, list)
  const cards = read<Record<string, CardStates>>(CARDS_KEY, {})
  delete cards[key]
  write(CARDS_KEY, cards)
  return list
}

// --- Flashcards --------------------------------------------------------------

export function buildCards({ notes }: StudyNotesResponse): Card[] {
  return [
    ...notes.keyTerms.map((t) => ({
      id: `t:${t.term}`,
      kind: "Term" as const,
      front: t.term,
      back: t.definition,
    })),
    ...notes.revisionQuestions.map((q) => ({
      id: `q:${q.question}`,
      kind: "Question" as const,
      front: q.question,
      back: q.answer,
    })),
  ]
}

export function loadCardStates(key: string): CardStates {
  return read<Record<string, CardStates>>(CARDS_KEY, {})[key] ?? {}
}

export function gradeCard(
  key: string,
  cardId: string,
  knewIt: boolean,
  now = Date.now(),
): CardStates {
  const all = read<Record<string, CardStates>>(CARDS_KEY, {})
  const states = all[key] ?? {}
  const current = states[cardId]
  // Only move up a box when the card was actually due, so replaying a deck
  // the same day can't fake long-term memory.
  if (knewIt && current && current.due > now) return states
  const box = knewIt ? Math.min((current?.box ?? 0) + 1, INTERVALS.length - 1) : 0
  states[cardId] = { box, due: now + INTERVALS[box] * DAY }
  all[key] = states
  write(CARDS_KEY, all)
  return states
}

export function dueCards(cards: Card[], states: CardStates, now = Date.now()): Card[] {
  return cards.filter((c) => !states[c.id] || states[c.id].due <= now)
}

// 0–100: how far the deck has climbed towards the top box.
export function mastery(cards: Card[], states: CardStates): number {
  if (!cards.length) return 0
  const total = cards.reduce((sum, c) => sum + (states[c.id]?.box ?? 0), 0)
  return Math.round((total / (cards.length * (INTERVALS.length - 1))) * 100)
}

// --- Quiz --------------------------------------------------------------------

export function loadBestScore(key: string): number {
  return read<Record<string, number>>(BEST_KEY, {})[key] ?? 0
}

export function saveBestScore(key: string, percent: number): number {
  const all = read<Record<string, number>>(BEST_KEY, {})
  all[key] = Math.max(all[key] ?? 0, percent)
  write(BEST_KEY, all)
  return all[key]
}

// --- Streak ------------------------------------------------------------------

// Local calendar day, so the streak rolls over at the learner's midnight.
function dayString(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
}

function yesterday(now: Date): string {
  return dayString(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))
}

export function loadStreak(now = new Date()): number {
  const s = read<Streak | null>(STREAK_KEY, null)
  if (!s) return 0
  return s.last === dayString(now) || s.last === yesterday(now) ? s.count : 0
}

export function recordStudy(now = new Date()): number {
  const today = dayString(now)
  const s = read<Streak | null>(STREAK_KEY, null)
  if (s?.last === today) return s.count
  const count = s?.last === yesterday(now) ? s.count + 1 : 1
  write(STREAK_KEY, { count, last: today })
  return count
}
