"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { NAME_MAX, plural } from "@/lib/codeme/days"
import { GOAL_ICONS, guessIcon, type GoalIcon } from "@/lib/codeme/goals"
import { Field, main, PasswordField, Problem, ProfileFields, useAction } from "./form"
import { Icon, type IconName } from "./icons"
import type { useInstall } from "./install"
import { change, create, leave, remove, saveProfile } from "./store"
import { GoalTile } from "./today"

const ideas = ["100 push-ups", "Read 10 pages", "Write code", "Walk 30 minutes", "Drink 2 litres of water"]
const round = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10 active:bg-white/10"
const quiet = "inline-flex min-h-12 flex-1 items-center justify-center rounded-[15px] bg-white/10 px-5 font-semibold hover:bg-white/15 active:opacity-60"
const danger = "inline-flex min-h-12 flex-1 items-center justify-center rounded-[15px] bg-[#FFB8A3] px-5 font-semibold text-[#0A0B10] active:opacity-60 disabled:opacity-60"
const isPhone = () => window.matchMedia("(max-width: 1023px)").matches

/** Opens while it is on the page. On a phone it can be pulled down to close. */
function Sheet({ label, title, onClose, under, children }: { label?: string; title?: string; onClose: () => void; /** Drops down from here on a computer. */ under?: DOMRect; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const pull = useRef<{ from: number; at: number; by: number } | null>(null)
  const closing = useRef(false)

  useLayoutEffect(() => {
    const el = ref.current!
    el.showModal()
    // iPhones lay the keyboard over the page, so the sheet stands on top of it.
    const view = window.visualViewport
    const fit = () => el.style.setProperty("--keyboard", `${Math.max(0, Math.round(window.innerHeight - (view?.height ?? window.innerHeight) - (view?.offsetTop ?? 0)))}px`)
    view?.addEventListener("resize", fit)
    return () => {
      view?.removeEventListener("resize", fit)
      el.close()
    }
  }, [])
  useEffect(() => {
    // The drop-down is placed once, so it closes rather than drift.
    const resize = () => under && !isPhone() && onClose()
    window.addEventListener("resize", resize)
    return () => window.removeEventListener("resize", resize)
  }, [under, onClose])

  const close = () => {
    const el = ref.current
    if (closing.current) return
    closing.current = true
    if (!el || !isPhone() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onClose()
    const slide = el.animate([{ transform: `translateY(${pull.current?.by ?? 0}px)` }, { transform: "translateY(100%)" }], { duration: 180, easing: "ease-in", fill: "forwards" })
    slide.onfinish = slide.oncancel = onClose
  }
  const letGo = (e: React.TouchEvent) => {
    const p = pull.current
    if (!p) return
    const quick = p.by / Math.max(1, e.timeStamp - p.at) > 0.5
    if (p.by > 110 || (quick && p.by > 24)) return close()
    pull.current = null
    ref.current!.style.transform = ""
    ref.current!.animate([{ transform: `translateY(${p.by}px)` }, { transform: "none" }], { duration: 180, easing: "ease-out" })
  }

  return (
    <dialog
      ref={ref}
      aria-label={label}
      aria-labelledby={title && "sheet-title"}
      onCancel={(e) => { e.preventDefault(); close() }}
      onClick={(e) => e.target === ref.current && close()}
      className={`cm-sheet ${under ? "is-menu" : ""}`}
      style={under && ({ "--top": `${Math.round(under.bottom + 4)}px`, "--left": `${Math.max(8, Math.round(under.left - 12))}px` } as React.CSSProperties)}
    >
      <div
        className="cm-grab"
        onTouchStart={(e) => { if (isPhone()) pull.current = { from: e.touches[0].clientY, at: e.timeStamp, by: 0 } }}
        onTouchMove={(e) => {
          if (!pull.current) return
          pull.current.by = Math.max(0, e.touches[0].clientY - pull.current.from)
          ref.current!.style.transform = `translateY(${pull.current.by}px)`
        }}
        onTouchEnd={letGo}
        onTouchCancel={letGo}
      >
        {title ? (
          <div className="flex items-center justify-between gap-3 pb-1 pl-5 pr-2 pt-1 lg:pt-2">
            <h2 id="sheet-title" className="cm-title text-[18px]">{title}</h2>
            <button type="button" aria-label="Close" onClick={close} className={round}><Icon name="x" className="h-[18px] w-[18px]" /></button>
          </div>
        ) : (
          <div className="h-3 lg:h-0" />
        )}
      </div>
      {children}
    </dialog>
  )
}

export interface Goal {
  id: string
  name: string
  icon: GoalIcon
  done: boolean
  run: number
  marked: number
}

export function Switcher({ goals, active, under, onPick, onEdit, onNew, onClose }: { goals: Goal[]; active: string; under: DOMRect; onPick: (id: string) => void; onEdit: (id: string) => void; onNew: () => void; onClose: () => void }) {
  return (
    <Sheet label="Your streaks" under={under} onClose={onClose}>
      <ul className="px-2">
        {goals.map((g) => (
          <li key={g.id} className={`mb-0.5 flex items-center rounded-2xl ${g.id === active ? "bg-white/10" : "hover:bg-white/5"}`}>
            <button type="button" autoFocus={g.id === active} aria-current={g.id === active || undefined} onClick={() => onPick(g.id)} className="cm-row flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-2xl py-2 pl-3 text-left">
              <GoalTile icon={g.icon} done={g.done} />
              <span className="min-w-0">
                <span className="block font-semibold leading-snug [overflow-wrap:anywhere]">{g.name}</span>
                <span className="block text-[13px] leading-snug text-[#a6adc4]">{g.done ? "Done today" : "Not done yet"}{g.run > 0 && `, ${plural(g.run, "day")} in a row`}</span>
              </span>
              {g.id === active && <Icon name="check" className="ml-auto h-4 w-4 text-[#39D65F]" />}
            </button>
            <button type="button" aria-label={`Edit ${g.name}`} onClick={() => onEdit(g.id)} className={`${round} mx-0.5 text-[#a6adc4]`}><Icon name="pencil-simple" className="h-[18px] w-[18px]" /></button>
          </li>
        ))}
      </ul>
      <div className="px-2 pt-1 lg:pb-1">
        <button type="button" onClick={onNew} className="cm-row flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 font-semibold hover:bg-white/5">
          <span className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-dashed border-[#5d6585]"><Icon name="plus" className="h-4 w-4" /></span> New streak
        </button>
      </div>
    </Sheet>
  )
}

function IconPicker({ value, onPick }: { value: GoalIcon; onPick: (icon: GoalIcon) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-[13px] font-medium">Icon</legend>
      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8 lg:grid-cols-6">
        {(Object.keys(GOAL_ICONS) as GoalIcon[]).map((icon) => (
          <label key={icon} className="cm-pick" title={GOAL_ICONS[icon]}>
            <input type="radio" name="icon" value={icon} checked={icon === value} onChange={() => onPick(icon)} className="sr-only" aria-label={GOAL_ICONS[icon]} />
            <Icon name={icon} className="h-[22px] w-[22px]" />
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** The name and picture of a goal. The picture follows the words until one is picked. */
function GoalForm({ goal, button, onSave, children }: { goal?: Goal; button: string; onSave: (name: string, icon: GoalIcon) => Promise<unknown>; children?: React.ReactNode }) {
  const [name, setName] = useState(goal?.name ?? "")
  const [picked, setPicked] = useState<GoalIcon | null>(goal?.icon ?? null)
  const { busy, error, run } = useAction()
  const icon = picked ?? guessIcon(name)
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!busy && name.trim()) void run(() => onSave(name.trim(), icon)) }} className="space-y-4 px-5 pb-3">
      <Field label={goal ? "Name" : "I will do this every day"} icon={icon} name="goal" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name your goal" maxLength={NAME_MAX} required autoComplete="off" enterKeyHint="done" autoFocus={!goal} />
      <IconPicker value={icon} onPick={setPicked} />
      {error && <Problem>{error.text}</Problem>}
      <button type="submit" disabled={busy} className={`${main} w-full`}>{busy ? "One moment…" : button}</button>
      {children}
    </form>
  )
}

/** The first screen after signing up: one tap starts a streak. */
export function FirstStreak({ name, onOwn }: { name: string; onOwn: () => void }) {
  const { busy, error, run } = useAction()
  return (
    <div className="px-4 pb-6 pt-7 lg:px-0">
      <h1 className="cm-title text-[26px] leading-tight [overflow-wrap:anywhere]">{name && `${name.split(" ")[0]}, what`}{!name && "What"} will you do every day?</h1>
      <p className="mt-1.5 text-[#a6adc4]">Pick one to start. You can add more later.</p>
      {error && <div className="mt-4"><Problem>{error.text}</Problem></div>}
      <ul className="mt-5 space-y-2">
        {ideas.map((idea) => (
          <li key={idea}>
            <button type="button" disabled={busy} onClick={() => void run(() => create(idea))} className="cm-row flex min-h-[60px] w-full items-center gap-3 rounded-[18px] bg-[var(--surface)] px-3 text-left font-medium hover:bg-[#1d2233]">
              <GoalTile icon={guessIcon(idea)} done={false} />{idea}<Icon name="plus" className="ml-auto mr-1.5 h-4 w-4 text-[#39D65F]" />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onOwn} className={`${main} mt-4 w-full`}>Write my own</button>
    </div>
  )
}

export const NewSheet = ({ onClose }: { onClose: () => void }) => (
  <Sheet title="New streak" onClose={onClose}>
    <GoalForm button="Start this streak" onSave={async (name, icon) => { await create(name, icon); onClose() }} />
  </Sheet>
)

export function EditSheet({ goal, onClose }: { goal: Goal; onClose: () => void }) {
  const [sure, setSure] = useState(false)
  const { busy, error, run } = useAction()
  return (
    <Sheet title={sure ? "Delete this streak?" : "Edit streak"} onClose={onClose}>
      {sure ? (
        <div className="space-y-4 px-5 pb-3">
          <p className="[overflow-wrap:anywhere]">“{goal.name}” and its {plural(goal.marked, "marked day")} will be gone for good.</p>
          {error && <Problem>{error.text}</Problem>}
          <div className="flex gap-2.5">
            <button type="button" onClick={() => setSure(false)} className={quiet}>Keep it</button>
            <button type="button" disabled={busy} onClick={() => void run(async () => { await remove(goal.id); onClose() })} className={danger}>Delete it</button>
          </div>
        </div>
      ) : (
        <GoalForm goal={goal} button="Save" onSave={async (name, icon) => { await change(goal.id, name, icon); onClose() }}>
          <button type="button" onClick={() => setSure(true)} className="cm-row !mt-1 flex min-h-11 w-full items-center justify-center gap-2 font-semibold text-[#FFB8A3]"><Icon name="trash" className="h-[18px] w-[18px]" />Delete streak</button>
        </GoalForm>
      )}
    </Sheet>
  )
}

const Row = ({ icon, warn, children }: { icon: IconName; warn?: boolean; children: React.ReactNode }) => (
  <>
    <Icon name={icon} className={`h-5 w-5 ${warn ? "" : "text-[#a6adc4]"}`} />
    <span className="min-w-0 flex-1">{children}</span>
  </>
)
const row = "cm-row flex min-h-[52px] w-full items-center gap-3 px-3.5 text-left font-medium hover:bg-white/5"
const group = "divide-y divide-white/[0.07] overflow-hidden rounded-[18px] bg-[var(--surface)]"
const go = <Icon name="caret-right" className="h-3.5 w-3.5 text-[#7d85a3]" />

interface AccountProps {
  person: { name: string; username: string; email: string }
  install: ReturnType<typeof useInstall>
  onEdit: () => void
  onDelete: () => void
}

const initials = (name: string) => name.split(" ").filter(Boolean).map((w) => Array.from(w)[0]).filter((_, i, all) => i === 0 || i === all.length - 1).join("").toUpperCase()

/** The Account tab on a phone; the same list in a window on a computer. */
export function Account({ person, install, onEdit, onDelete }: AccountProps) {
  const { busy, error, run } = useAction()
  return (
    <div className="space-y-3">
      <button type="button" onClick={onEdit} className="cm-row flex w-full items-center gap-3.5 rounded-[18px] bg-[var(--surface)] p-3.5 text-left hover:bg-[#1d2233]">
        <span aria-hidden className="cm-title flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#1b4a2a] text-[20px] !tracking-normal text-[#7be897]">{initials(person.name) || <Icon name="user" className="h-6 w-6" />}</span>
        <span className="min-w-0 flex-1">
          <span className="cm-title block text-[18px] leading-tight [overflow-wrap:anywhere]">{person.name || "Add your name"}</span>
          <span className="block text-[13.5px] text-[#a6adc4]">{person.username ? `@${person.username}` : "Choose a username"}</span>
        </span>
        <span className="flex items-center gap-1.5 pr-1 text-[13.5px] font-semibold text-[#5fe381]"><Icon name="pencil-simple" className="h-4 w-4" />Edit</span>
      </button>

      {!install.installed && (
        <div className="rounded-[18px] bg-[var(--surface)] p-3.5">
          <div className="flex gap-3">
            <Icon name="device-mobile-fill" className="mt-0.5 h-5 w-5 text-[#5fe381]" />
            <div>
              <h2 className="font-semibold leading-snug">Keep codeMe on your home screen</h2>
              {!install.install && <p className="mt-0.5 text-[13.5px] text-[#a6adc4]">{install.how}</p>}
            </div>
          </div>
          {install.install && <button type="button" onClick={install.install} className={`${main} mt-3 w-full`}>Install the app</button>}
        </div>
      )}

      {error && <Problem>{error.text}</Problem>}
      <div className={group}>
        <div className={`${row} hover:bg-transparent active:opacity-100`}><Row icon="envelope-simple"><span className="cm-copy [overflow-wrap:anywhere]">{person.email}</span></Row></div>
        <a href="/privacy" className={row}><Row icon="shield-check">How we handle your data</Row>{go}</a>
        <a href="/" className={row}><Row icon="globe-simple">Made by kindyTech</Row>{go}</a>
      </div>
      <div className={group}>
        <button type="button" disabled={busy} onClick={() => void run(() => leave())} className={row}><Row icon="sign-out">Log out</Row></button>
        <button type="button" onClick={onDelete} className={`${row} text-[#FFB8A3]`}><Row icon="trash" warn>Delete account</Row></button>
      </div>
    </div>
  )
}

export const AccountSheet = ({ onClose, ...rest }: AccountProps & { onClose: () => void }) => (
  <Sheet title="Account" onClose={onClose}><div className="px-4 pb-1 [--surface:#232839]"><Account {...rest} /></div></Sheet>
)

export function ProfileSheet({ person, onClose }: { person: AccountProps["person"]; onClose: () => void }) {
  const { busy, error, run } = useAction()
  return (
    <Sheet title="Edit profile" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          void run(async () => { await saveProfile(String(form.get("name")), String(form.get("username"))); onClose() })
        }}
        className="space-y-4 px-5 pb-3"
      >
        <ProfileFields name={person.name} username={person.username} error={error} />
        {error && !error.field && <Problem>{error.text}</Problem>}
        <button type="submit" disabled={busy} className={`${main} w-full`}>{busy ? "One moment…" : "Save"}</button>
      </form>
    </Sheet>
  )
}

export function DeleteAccountSheet({ onClose }: { onClose: () => void }) {
  const { busy, error, run } = useAction()
  return (
    <Sheet title="Delete your account?" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); const password = String(new FormData(e.currentTarget).get("password")); void run(() => leave(password)) }} className="space-y-4 px-5 pb-3">
        <p>All your streaks and marked days will be gone for good.</p>
        <PasswordField label="Your password" error={error} />
        {error && !error.field && <Problem>{error.text}</Problem>}
        <div className="flex gap-2.5">
          <button type="button" onClick={onClose} className={quiet}>Keep it</button>
          <button type="submit" disabled={busy} className={danger}>Delete it</button>
        </div>
      </form>
    </Sheet>
  )
}
