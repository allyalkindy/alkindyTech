import type { PortableTextBlock } from "@portabletext/types"
import { blockText, slugify } from "./blog"

// Reads the structure already in a post (numbered steps, prices, warnings,
// questions) so each part can have its own layout. Writers change nothing in
// Sanity: anything not recognised is simply shown as ordinary text.

type Block = PortableTextBlock & { style?: string; listItem?: string; url?: string }
type Span = { text: string; marks?: string[] }

export type Labelled = { label: string; block: PortableTextBlock }
export type Bill = { title: string; note: string; rows: { name: string; amount: string }[]; total: string; totalNote: string }
export type Scale = { unit: [string, string]; before: string; after: string; points: { n: number; amount: number }[] }

export type Part =
  | { type: "text"; blocks: PortableTextBlock[] }
  | { type: "image"; block: PortableTextBlock }
  | { type: "heading"; text: string }
  | { type: "answer"; label: string; block: PortableTextBlock }
  | { type: "note"; tone: "do" | "warn" | "info"; label: string; block: PortableTextBlock }
  | { type: "bills"; bills: Bill[] }
  | { type: "scale"; scale: Scale }
  | { type: "labels"; items: Labelled[] }
  | { type: "lights"; items: (Labelled & { light: Light })[] }
  | { type: "prices"; rows: { name: string; price: string }[] }
  | { type: "questions"; items: PortableTextBlock[] }
  | { type: "checklist"; items: PortableTextBlock[] }
  | { type: "steps"; steps: { title: string; parts: Part[] }[] }
  | { type: "faq"; items: { question: string; parts: Part[] }[] }

export type Light = "go" | "slow" | "stop"
export type Chapter = { id: string; kicker: string | null; title: string; closing: boolean; parts: Part[] }
export type Article = { intro: Part[]; chapters: Chapter[] }

const spans = (b: Block) => (b.children ?? []) as unknown as Span[]
const isBold = (s?: Span) => !!s?.marks?.includes("strong")

/** "**Muhimu:** uliza…" becomes the label "Muhimu" and the rest of the paragraph. */
function splitLabel(b: Block): Labelled | null {
  const [first, ...rest] = spans(b)
  const label = first?.text.trim()
  if (b._type !== "block" || !isBold(first) || !label?.endsWith(":") || !rest.length) return null
  const children = rest.map((s, i) => (i ? s : { ...s, text: s.text.replace(/^\s+/, "").replace(/^./, (c) => c.toUpperCase()) }))
  return { label: label.slice(0, -1), block: { ...b, listItem: undefined, children } as unknown as PortableTextBlock }
}

const number = (s: string) => Number(s.replace(/\D/g, ""))

/** "router Sh 350,000, nyaya Sh 150,000. Jumla: karibu Sh 500,000 (…)" */
function readBill(b: Block): Bill | null {
  const text = blockText(b)
  const m = /^(.+?):\s*(.+?)\.\s*Jumla:\s*((?:karibu\s+)?Sh [\d,]+)\s*(?:\((.+)\))?\.?\s*$/i.exec(text)
  if (!m || !splitLabel(b)) return null
  const rows = m[2].split(/,\s+/).flatMap((r) => { const x = /^(\D+?)\s+(Sh [\d,]*\d)$/.exec(r); return x ? [x] : [] }).map((r) => ({ name: r[1].replace(/^./, (c) => c.toUpperCase()), amount: r[2] }))
  if (rows.length < 2 || rows.reduce((sum, r) => sum + number(r.amount), 0) !== number(m[3])) return null
  const title = /^(.+?)\s*\((.+)\)$/.exec(m[1])
  return { title: title?.[1] ?? m[1], note: title?.[2] ?? "", rows, total: m[3], totalNote: m[4] ?? "" }
}

/** "Wateja 10 kwa siku: unabaki karibu Sh 140,000 kwa mwezi", three times or more, on a straight line. */
function readScale(items: Labelled[]): Scale | null {
  const rows = items.map((i) => {
    const l = /^(\D+)(\d+)(\D*)$/.exec(i.label)
    const t = /^(.*?)Sh ([\d,]*\d)([^.]*)/.exec(blockText(i.block))
    return l && t ? { a: l[1], n: Number(l[2]), b: l[3], before: t[1], amount: number(t[2]), after: t[3] } : null
  })
  const [first] = rows
  if (rows.length < 3 || !first || rows.some((r) => !r || r.a !== first.a || r.b !== first.b)) return null
  const points = rows.map((r) => ({ n: r!.n, amount: r!.amount }))
  const slope = (p: { n: number; amount: number }, q: { n: number; amount: number }) => (q.amount - p.amount) / (q.n - p.n)
  const rate = slope(points[0], points[1])
  // Between the writer's own figures nothing may be guessed unless they grow evenly.
  if (!(rate > 0) || points.some((p, i) => i > 0 && (p.n <= points[i - 1].n || Math.abs(slope(points[i - 1], p) - rate) > rate * 0.001))) return null
  return { unit: [first.a.trim(), first.b.trim()], before: first.before.trim(), after: first.after.trim() || rows.map((r) => r!.after.trim()).find(Boolean) || "", points }
}

const lightOf = (label: string): Light | null =>
  /^(epuka|hatari|usifanye)/i.test(label) ? "stop" : /^(tahadhari|kuwa makini)/i.test(label) ? "slow" : /^salama/i.test(label) ? "go" : null

const noteTone = (label: string) =>
  /^(cha kufanya|fanya hivi|kidokezo)/i.test(label) ? "do" : /^(muhimu|onyo|tahadhari|angalizo)/i.test(label) ? "warn" : /^(kumbuka|fahamu|je, wajua)/i.test(label) ? "info" : null

function readList(items: Block[], intro: boolean): Part[] {
  const plain: Part[] = [{ type: "text", blocks: items }]
  const boldStart = items.every((b) => isBold(spans(b)[0]))
  if (items[0].listItem === "number") {
    if (intro && boldStart && items.length <= 4 && items.every((b) => spans(b)[0].text.includes("?"))) return [{ type: "questions", items }]
    return boldStart && items.length >= 4 ? [{ type: "checklist", items }] : plain
  }
  const labelled = items.map(splitLabel)
  if (items.length >= 2 && labelled.every(Boolean)) {
    const all = labelled as Labelled[]
    const lights = all.map((i) => ({ ...i, light: lightOf(i.label) }))
    if (lights.every((i) => i.light) && new Set(lights.map((i) => i.light)).size > 1) return [{ type: "lights", items: lights as (Labelled & { light: Light })[] }]
    const scale = readScale(all)
    return scale ? [{ type: "scale", scale }, { type: "labels", items: all }] : [{ type: "labels", items: all }]
  }
  const prices = items.map((b) => (spans(b).length === 1 ? /^([^:]+):\s*(.*Sh [\d,]+.*)$/.exec(blockText(b)) : null))
  if (items.length >= 2 && prices.every(Boolean)) return [{ type: "prices", rows: prices.map((p) => ({ name: p![1], price: p![2] })) }]
  return plain
}

function readParts(blocks: Block[], intro = false): Part[] {
  const parts: Part[] = []
  const text = (b: Block) => {
    const last = parts.at(-1)
    if (last?.type === "text" && !(last.blocks[0] as Block).listItem) last.blocks.push(b)
    else parts.push({ type: "text", blocks: [b] })
  }
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]
    if (b._type === "image") {
      if (b.url) parts.push({ type: "image", block: b })
      continue
    }
    if (b.listItem) {
      const run = [b]
      while (blocks[i + 1]?.listItem === b.listItem) run.push(blocks[++i])
      parts.push(...readList(run, intro))
      continue
    }
    if (b.style === "h3") {
      parts.push({ type: "heading", text: blockText(b) })
      continue
    }
    if (b.style === "normal") {
      const bill = readBill(b)
      const last = parts.at(-1)
      if (bill) {
        if (last?.type === "bills") last.bills.push(bill)
        else parts.push({ type: "bills", bills: [bill] })
        continue
      }
      const labelled = splitLabel(b)
      if (labelled && /^jibu/i.test(labelled.label)) {
        parts.push({ type: "answer", ...labelled })
        continue
      }
      const tone = labelled && noteTone(labelled.label)
      if (labelled && tone) {
        parts.push({ type: "note", tone, ...labelled })
        continue
      }
    }
    text(b)
  }
  return parts
}

/** Splits at h3s: what comes before the first one, then each heading with its blocks. */
function splitAtH3(blocks: Block[]) {
  const before: Block[] = []
  const groups: { title: string; blocks: Block[] }[] = []
  for (const b of blocks) {
    if (b.style === "h3") groups.push({ title: blockText(b), blocks: [] })
    else (groups.at(-1)?.blocks ?? before).push(b)
  }
  return { before, groups }
}

function readChapter(title: string, blocks: Block[]): Part[] {
  const { before, groups } = splitAtH3(blocks)
  if (/^maswali/i.test(title) && groups.length >= 2) {
    return [...readParts(before), { type: "faq", items: groups.map((g) => ({ question: g.title, parts: readParts(g.blocks) })) }]
  }
  const parts = readParts(before)
  for (const g of groups) {
    const step = /^Hatua ya \d+:\s*(.+)$/i.exec(g.title)
    if (!step) {
      parts.push({ type: "heading", text: g.title }, ...readParts(g.blocks))
      continue
    }
    const item = { title: step[1], parts: readParts(g.blocks) }
    const last = parts.at(-1)
    if (last?.type === "steps") last.steps.push(item)
    else parts.push({ type: "steps", steps: [item] })
  }
  return parts
}

export function readArticle(body: PortableTextBlock[]): Article {
  const blocks = body as Block[]
  const starts = blocks.flatMap((b, i) => (b.style === "h2" ? [i] : []))
  const used = new Map<string, number>()
  return {
    intro: readParts(blocks.slice(0, starts[0] ?? blocks.length), true),
    chapters: starts.map((at, i) => {
      const full = blockText(blocks[at])
      const kicker = /^(Sehemu ya \d+):\s*(.+)$/i.exec(full)
      const base = slugify(full) || "sehemu"
      const seen = used.get(base) ?? 0
      used.set(base, seen + 1)
      const title = kicker?.[2] ?? full
      const inside = blocks.slice(at + 1, starts[i + 1] ?? blocks.length)
      const closing = /^(hitimisho|mwisho)/i.test(full)
      return {
        id: seen ? `${base}-${seen + 1}` : base,
        kicker: kicker?.[1] ?? null,
        title,
        closing,
        parts: closing ? readClosing(inside) : readChapter(title, inside),
      }
    }),
  }
}

/** In a conclusion, "Kwa mtumiaji: …" paragraphs stand side by side. */
function readClosing(blocks: Block[]): Part[] {
  const labels: Labelled[] = []
  const rest: Block[] = []
  for (const b of blocks) {
    const l = b.style === "normal" && !b.listItem ? splitLabel(b) : null
    if (l) labels.push(l)
    else rest.push(b)
  }
  return labels.length >= 2 ? [{ type: "labels", items: labels }, ...readParts(rest)] : readParts(blocks)
}
