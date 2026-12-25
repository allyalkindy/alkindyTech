import Image from "next/image"
import { PortableText, type PortableTextComponents } from "@portabletext/react"
import type { PortableTextBlock } from "@portabletext/types"
import { blockText, slugify } from "@/lib/blog"

const components: PortableTextComponents = {
  block: {
    h2: ({ children, value }) => (
      <h2 id={slugify(blockText(value))} className="mb-4 mt-12 scroll-mt-28 font-serif text-3xl text-foreground sm:text-4xl">
        {children}
      </h2>
    ),
    h3: ({ children }) => <h3 className="mb-3 mt-9 font-serif text-2xl text-foreground">{children}</h3>,
    normal: ({ children }) => <p className="my-5 text-[1.0625rem] leading-[1.75] sm:text-lg sm:leading-[1.8] text-foreground/85">{children}</p>,
    blockquote: ({ children }) => (
      <blockquote className="my-8 border-l-4 border-primary pl-6 font-serif text-2xl italic leading-snug text-foreground">{children}</blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="my-5 list-disc space-y-2 pl-6 text-lg leading-[1.8] text-foreground/85 marker:font-semibold marker:text-primary">{children}</ul>,
    number: ({ children }) => <ol className="my-5 list-decimal space-y-2 pl-6 text-lg leading-[1.8] text-foreground/85 marker:font-semibold marker:text-primary">{children}</ol>,
  },
  marks: {
    strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
    link: ({ children, value }) => {
      const href: string = value?.href ?? "#"
      const external = /^https?:\/\//.test(href)
      return (
        <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="text-primary underline underline-offset-4 hover:text-moss">
          {children}
        </a>
      )
    },
  },
  types: {
    image: ({ value }) =>
      value?.url ? (
        <figure className="my-10">
          <Image
            src={value.url}
            alt={value.alt ?? ""}
            width={value.width || 1200}
            height={value.height || 675}
            sizes="(min-width: 768px) 720px, 100vw"
            className="h-auto w-full rounded-2xl border sm:rounded-3xl border-foreground/10"
          />
          {value.caption && <figcaption className="mt-3 text-center text-sm text-muted-foreground">{value.caption}</figcaption>}
        </figure>
      ) : null,
  },
}

export function PortableBody({ value }: { value: PortableTextBlock[] }) {
  return <PortableText value={value} components={components} />
}
