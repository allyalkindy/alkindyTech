"use client"

// Multiple-choice quiz built on the device from the key terms: read a
// definition, pick the term. No extra AI calls.

import { useCallback, useEffect, useState } from "react"
import { Check, RotateCcw, Trophy, X, Zap } from "lucide-react"
import type { StudyNotesResponse } from "@/lib/study-notes/types"
import { Confetti } from "./confetti"
import { loadBestScore, recordStudy, saveBestScore } from "./storage"

export const MIN_QUIZ_TERMS = 4
const MAX_QUESTIONS = 10

interface Question {
  definition: string
  answer: string
  options: string[]
}

function shuffle<T>(list: T[]): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function buildQuiz(data: StudyNotesResponse): Question[] {
  // One entry per term name, so two options can never be identical.
  const terms = Array.from(new Map(data.notes.keyTerms.map((t) => [t.term, t])).values())
  if (terms.length < MIN_QUIZ_TERMS) return []
  return shuffle(terms)
    .slice(0, MAX_QUESTIONS)
    .map((t) => ({
      definition: t.definition,
      answer: t.term,
      options: shuffle([
        t.term,
        ...shuffle(terms.filter((o) => o.term !== t.term))
          .slice(0, 3)
          .map((o) => o.term),
      ]),
    }))
}

export function Quiz({ data, storageKey }: { data: StudyNotesResponse; storageKey: string }) {
  const [questions, setQuestions] = useState(() => buildQuiz(data))
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [best, setBest] = useState(() => loadBestScore(storageKey))
  const [newBest, setNewBest] = useState(false)

  const question = questions[index]
  const finished = questions.length > 0 && !question

  const pick = useCallback(
    (option: string) => {
      if (!question || picked) return
      setPicked(option)
      const right = option === question.answer
      if (right) setScore((s) => s + 1)
      setCombo((c) => (right ? c + 1 : 0))
    },
    [question, picked],
  )

  const next = () => {
    if (index === questions.length - 1) {
      const percent = Math.round((score / questions.length) * 100)
      setNewBest(percent > best)
      setBest(saveBestScore(storageKey, percent))
      recordStudy()
    }
    setPicked(null)
    setIndex((i) => i + 1)
  }

  const restart = () => {
    setQuestions(buildQuiz(data))
    setIndex(0)
    setPicked(null)
    setScore(0)
    setCombo(0)
    setNewBest(false)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return
      const option = question?.options[Number(e.key) - 1]
      if (option) pick(option)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [question, pick])

  if (!questions.length) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        A quiz needs at least {MIN_QUIZ_TERMS} key terms. Try the Exam prep style for this video.
      </div>
    )
  }

  if (finished) {
    const percent = Math.round((score / questions.length) * 100)
    return (
      <div className="rounded-2xl border border-border bg-card shadow-professional p-8 text-center">
        {percent >= 80 && <Confetti />}
        <Trophy className="mx-auto w-10 h-10 text-primary" />
        <p className="mt-4 font-serif text-5xl text-foreground tabular-nums">{percent}%</p>
        <h2 className="mt-2 font-serif text-xl text-foreground">
          {percent >= 80 ? "Excellent work" : percent >= 50 ? "Good progress" : "Worth another round"}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {score} of {questions.length} correct · {newBest ? "New personal best!" : `Best ${best}%`}
        </p>
        <button type="button" onClick={restart} className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background hover:opacity-90 transition-opacity">
          <RotateCcw className="w-4 h-4" /> Try again
        </button>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-border bg-card shadow-professional p-5 sm:p-8 space-y-5">
      <div className="flex items-center justify-between gap-3 text-xs font-semibold text-muted-foreground">
        <span className="uppercase tracking-widest tabular-nums">
          Question {index + 1} of {questions.length}
        </span>
        {combo >= 2 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-primary">
            <Zap className="w-3.5 h-3.5 fill-current" /> {combo} in a row
          </span>
        )}
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${(index / questions.length) * 100}%` }} />
      </div>

      <p className="font-serif text-lg sm:text-xl leading-snug text-foreground">{question.definition}</p>

      <div className="space-y-2.5">
        {question.options.map((option, i) => {
          const isAnswer = picked && option === question.answer
          const isWrong = picked === option && option !== question.answer
          return (
            <button
              key={option}
              type="button"
              onClick={() => pick(option)}
              aria-disabled={!!picked}
              className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium text-foreground transition-colors ${
                isAnswer
                  ? "border-moss bg-moss/15"
                  : isWrong
                    ? "border-destructive bg-destructive/10"
                    : picked
                      ? "border-border opacity-60"
                      : "border-border hover:border-primary/50 hover:bg-primary/[0.05]"
              }`}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-xs text-muted-foreground">
                {i + 1}
              </span>
              <span className="flex-1">{option}</span>
              {isAnswer && <Check className="w-4 h-4 text-moss" aria-label="Correct answer" />}
              {isWrong && <X className="w-4 h-4 text-destructive" aria-label="Wrong answer" />}
            </button>
          )
        })}
      </div>

      {picked && (
        <button type="button" onClick={next} className="w-full rounded-full bg-foreground px-4 py-3 text-sm font-semibold text-background hover:opacity-90 transition-opacity">
          {index === questions.length - 1 ? "See my score" : "Next question"}
        </button>
      )}
    </div>
  )
}
