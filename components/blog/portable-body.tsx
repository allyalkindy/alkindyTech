import Image from "next/image"
import { PortableText, type PortableTextComponents } from "@portabletext/react"
import type { PortableTextBlock } from "@portabletext/types"
import { Ban, Check, ChevronDown, Lightbulb, ListChecks, AlertTriangle } from "lucide-react"
import type { Chapter, Labelled, Light, Part } from "@/lib/article"
import { blockText } from "@/lib/blog"
import { Checklist } from "./checklist"
import { ScaleSlider } from "./scale-slider"

const components: PortableTextComponents = {
  block: {
    h3: ({ children }) => <h3 className="reader-h3">{children}</h3>,
    h4: ({ children }) => <h4 className="reader-h3">{children}</h4>,
    normal: ({ children, value }) => {
      // A paragraph that is all italics is small print.
      const fine = (value.children as { text: string; marks?: string[] }[]).every((c) => !c.text.trim() || c.marks?.includes("em"))
      return <p className={fine ? "reader-fine" : undefined}>{children}</p>
    },
    blockquote: ({ children }) => <blockquote>{children}</blockquote>,
  },
  list: {
    bullet: ({ children }) => <ul className="reader-list">{children}</ul>,
    number: ({ children }) => <ol className="reader-list">{children}</ol>,
  },
  marks: {
    strong: ({ children }) => <strong>{children}</strong>,
    em: ({ children }) => <em>{children}</em>,
    link: ({ children, value }) => {
      const href: string = value?.href ?? "#"
      const external = /^https?:\/\//.test(href)
      return (
        <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {children}
        </a>
      )
    },
  },
}

// The same words without the paragraph around them, for use inside other elements.
const inlineComponents: PortableTextComponents = {
  ...components,
  block: { normal: ({ children }) => <>{children}</> },
}
const Inline = ({ block }: { block: PortableTextBlock }) => (
  <PortableText value={[{ ...block, listItem: undefined, style: "normal" } as PortableTextBlock]} components={inlineComponents} />
)

const notes = {
  do: { icon: ListChecks, className: "bg-[#C6F432] text-[#0A0B10]" },
  warn: { icon: AlertTriangle, className: "bg-[#FFC9B8] text-[#0A0B10]" },
  info: { icon: Lightbulb, className: "bg-[#A9B4FF] text-[#0A0B10]" },
}

const lights: Record<Light, { icon: typeof Check; className: string }> = {
  go: { icon: Check, className: "bg-[#17834A] text-white" },
  slow: { icon: AlertTriangle, className: "bg-[#FFC53D] text-[#0A0B10]" },
  stop: { icon: Ban, className: "bg-[#C62F2B] text-white" },
}

function Labels({ items }: { items: Labelled[] }) {
  return (
    <dl className="reader-rows">
      {items.map((i) => (
        <div key={i.label} className="py-6 sm:py-7">
          <dt className="font-serif text-[1.65rem] leading-tight text-foreground">{i.label}</dt>
          <dd className="mt-2"><Inline block={i.block} /></dd>
        </div>
      ))}
    </dl>
  )
}

function PartView({ part, targets }: { part: Part; targets: string[] }) {
  switch (part.type) {
    case "text":
      return <PortableText value={part.blocks} components={components} />

    case "heading":
      return <h3 className="reader-h3">{part.text}</h3>

    case "image": {
      const img = part.block as unknown as { url: string; alt?: string; width?: number; height?: number; caption?: string }
      return (
        <figure className="reader-wide">
          <div className="overflow-hidden rounded-[1.5rem] sm:rounded-[2.5rem]">
            <Image
              src={img.url}
              alt={img.alt ?? ""}
              width={img.width || 1600}
              height={img.height || 900}
              sizes="(min-width: 1200px) 1120px, 100vw"
              className="reader-photo h-auto w-full"
            />
          </div>
          {img.caption && <figcaption className="mt-3 text-center font-sans text-sm text-muted-foreground">{img.caption}</figcaption>}
        </figure>
      )
    }

    case "answer":
      return (
        <div className="reader-out my-12 rounded-[2rem] bg-[#C6F432] p-7 text-[#0A0B10] sm:rounded-[2.5rem] sm:p-12">
          <p className="!my-0 font-sans text-base font-bold">{part.label}</p>
          <p className="!mb-0 !mt-3 !text-[1.5rem] !leading-[1.36] sm:!text-[1.85rem]"><Inline block={part.block} /></p>
        </div>
      )

    case "note": {
      const { icon: Icon, className } = notes[part.tone]
      return (
        <aside className={`reader-out my-10 rounded-[1.75rem] p-6 sm:flex sm:gap-6 sm:p-8 ${className}`}>
          <Icon aria-hidden className="h-8 w-8 shrink-0" strokeWidth={1.8} />
          <div className="mt-3 sm:mt-0">
            <p className="!my-0 font-sans text-base font-bold">{part.label}</p>
            <p className="!mb-0 !mt-1.5"><Inline block={part.block} /></p>
          </div>
        </aside>
      )
    }

    case "questions":
      return (
        <ol className="reader-out my-12 grid gap-px sm:grid-cols-2 sm:gap-10">
          {part.items.map((b, i) => {
            const [q, ...rest] = b.children as unknown as { text: string }[]
            const target = targets[i]
            const body = (
              <>
                <span className="block font-serif text-[2rem] leading-[1.1] tracking-[-0.01em] text-foreground sm:text-[2.35rem]">{q.text}</span>
                <span className="mt-3 block font-sans text-base text-muted-foreground">{rest.map((r) => r.text).join("").trim().replace(/^\((.+)\)$/, (_, s: string) => s[0].toUpperCase() + s.slice(1))}</span>
              </>
            )
            return (
              <li key={i} className="border-t-2 border-foreground py-5">
                {target ? <a href={`#${target}`} className="group block !no-underline">{body}<ChevronDown aria-hidden className="mt-3 h-6 w-6 transition-transform group-hover:translate-y-1" /></a> : body}
              </li>
            )
          })}
        </ol>
      )

    case "bills":
      return (
        <div className={`reader-wide grid items-start gap-6 font-sans text-[#0A0B10] ${part.bills.length > 1 ? "md:grid-cols-2 md:gap-8" : "max-w-xl"}`}>
          {part.bills.map((bill, i) => (
            <div key={bill.title} className={`reader-bill bg-white px-6 pb-12 pt-8 sm:px-9 ${part.bills.length > 1 ? (i % 2 ? "md:mt-10 md:rotate-[1.2deg]" : "md:-rotate-[1.2deg]") : ""}`}>
              <h4 className="font-serif text-3xl leading-tight">{bill.title}</h4>
              {bill.note && <p className="!mb-0 !mt-1 !text-base text-[#4C5063]">{bill.note.replace(/^./, (c) => c.toUpperCase())}</p>}
              <dl className="mt-7 space-y-3.5 text-base sm:text-lg">
                {bill.rows.map((r) => (
                  <div key={r.name} className="flex items-baseline gap-2">
                    <dt>{r.name}</dt>
                    <span aria-hidden className="mb-1 flex-1 border-b-2 border-dotted border-[#0A0B10]/25" />
                    <dd className="whitespace-nowrap tabular-nums">{r.amount}</dd>
                  </div>
                ))}
                <div className="!mt-6 border-t-2 border-[#0A0B10] pt-5">
                  <dt className="font-semibold">Jumla</dt>
                  <dd className="font-serif text-[2.1rem] leading-tight tabular-nums sm:text-[2.6rem]">{bill.total.replace(/^./, (c) => c.toUpperCase()).replace(/Sh /, "Sh\u00a0")}</dd>
                </div>
              </dl>
              {bill.totalNote && <p className="!mb-0 !mt-1 !text-base text-[#4C5063]">{bill.totalNote.replace(/^./, (c) => c.toUpperCase())}</p>}
            </div>
          ))}
        </div>
      )

    case "scale":
      return <ScaleSlider {...part.scale} />

    case "labels":
      return <Labels items={part.items} />

    case "lights":
      return (
        <ul className="reader-out my-10 space-y-3">
          {part.items.map((i) => {
            const { icon: Icon, className } = lights[i.light]
            return (
              <li key={i.label} className={`flex items-start gap-5 rounded-[1.75rem] p-6 sm:items-center sm:gap-7 sm:p-8 ${className}`}>
                <Icon aria-hidden className="h-9 w-9 shrink-0 sm:h-12 sm:w-12" strokeWidth={2.2} />
                <div>
                  <p className="!my-0 font-serif !text-[1.85rem] !leading-tight">{i.label}</p>
                  <p className="!mb-0 !mt-1"><Inline block={i.block} /></p>
                </div>
              </li>
            )
          })}
        </ul>
      )

    case "prices":
      return (
        <dl className="reader-rows font-sans">
          {part.rows.map((r) => (
            <div key={r.name} className="flex flex-col gap-x-8 gap-y-1 py-5 sm:flex-row sm:items-baseline sm:justify-between">
              <dt className="text-lg text-muted-foreground">{r.name}</dt>
              <dd className="text-xl font-semibold tabular-nums text-foreground sm:text-right">{r.price.replace(/^./, (c) => c.toUpperCase())}</dd>
            </div>
          ))}
        </dl>
      )

    case "checklist":
      return (
        <Checklist total={part.items.length} id={blockText(part.items[0]).slice(0, 40)}>
          {part.items.map((b, i) => <span key={i}><Inline block={b} /></span>)}
        </Checklist>
      )

    case "steps":
      return (
        <ol className="my-6">
          {part.steps.map((step, i) => (
            <li key={step.title} className="reader-step">
              <span aria-hidden className="reader-step-number">{i + 1}</span>
              <div className="min-w-0">
                <div aria-hidden className="flex gap-1.5">
                  {part.steps.map((s, n) => <span key={s.title} className={`h-1.5 w-7 rounded-full ${n <= i ? "bg-foreground" : "bg-foreground/15"}`} />)}
                </div>
                <h3 className="reader-h3 !mt-4">
                  <span className="mb-1 block font-sans text-base font-semibold tracking-normal text-muted-foreground">Hatua ya {i + 1} kati ya {part.steps.length}</span>
                  {step.title}
                </h3>
                <Parts parts={step.parts} />
              </div>
            </li>
          ))}
        </ol>
      )

    case "faq":
      return (
        <div className="reader-out my-10 border-b-2 border-foreground">
          {part.items.map((item, i) => (
            <details key={item.question} open={i === 0} className="reader-faq group border-t-2 border-foreground">
              <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
                <h3 className="font-serif text-[1.65rem] leading-[1.15] text-foreground sm:text-[2.1rem]">{item.question}</h3>
                <ChevronDown aria-hidden className="mt-1 h-7 w-7 shrink-0 transition-transform duration-300 group-open:rotate-180" />
              </summary>
              <div className="-mt-3 pb-4 sm:pr-16"><Parts parts={item.parts} /></div>
            </details>
          ))}
        </div>
      )
  }
}

export function Parts({ parts, targets = [] }: { parts: Part[]; targets?: string[] }) {
  return <>{parts.map((p, i) => <PartView key={i} part={p} targets={targets} />)}</>
}

export function ChapterView({ chapter }: { chapter: Chapter }) {
  const [first, ...rest] = chapter.parts
  const panel = chapter.closing && first?.type === "labels" ? first.items : null
  return (
    <section aria-labelledby={chapter.id} data-chapter={chapter.id} className="reader-chapter">
      <h2 id={chapter.id}>
        {chapter.kicker && <span className="mb-3 block font-serif text-[1.6rem] italic tracking-normal text-primary sm:text-[2rem]">{chapter.kicker}<span className="sr-only">: </span></span>}
        {chapter.title}
      </h2>
      {panel ? (
        <>
          <div className="reader-wide grid gap-10 rounded-[2rem] bg-[#23264A] p-7 text-white sm:rounded-[2.5rem] sm:p-12 md:grid-cols-2 md:gap-14">
            {panel.map((i) => (
              <div key={i.label}>
                <h3 className="font-serif text-[2rem] leading-tight text-[#C6F432] sm:text-[2.4rem]">{i.label}</h3>
                <p className="!mb-0 !mt-4"><Inline block={i.block} /></p>
              </div>
            ))}
          </div>
          <Parts parts={rest} />
        </>
      ) : (
        <Parts parts={chapter.parts} />
      )}
    </section>
  )
}
