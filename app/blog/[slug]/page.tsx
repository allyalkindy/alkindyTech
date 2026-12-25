import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowUpRight, ChevronDown } from "lucide-react"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { JsonLd } from "@/components/site/json-ld"
import { PortableBody } from "@/components/blog/portable-body"
import { PostCard } from "@/components/blog/post-card"
import { NewsletterForm } from "@/components/blog/newsletter-form"
import { blockText, formatDate, getPost, getPosts, getSlugs, readingMinutes, slugify } from "@/lib/blog"
import { breadcrumbs, ORG_ID, SITE_NAME, SITE_URL } from "@/lib/seo"

type Params = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = await getPost((await params).slug)
  if (!post) return { title: "Makala haipo", robots: { index: false } }
  const title = post.seoTitle || post.title
  const description = post.seoDescription || post.excerpt
  const path = `/blog/${post.slug}`
  const images = post.cover ? [{ url: post.cover.url, width: post.cover.width, height: post.cover.height, alt: post.cover.alt || post.title }] : [{ url: "/opengraph-image", width: 1200, height: 630 }]
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} | ${SITE_NAME}`, description, url: path, siteName: SITE_NAME, type: "article", locale: "sw_TZ", publishedTime: post.publishedAt, modifiedTime: post.updatedAt, authors: ["Ally M. Said"], images },
    twitter: { card: "summary_large_image", title: `${title} | ${SITE_NAME}`, description, images: images.map((i) => i.url) },
  }
}

export default async function PostPage({ params }: Params) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()

  const related = (await getPosts(4)).filter((p) => p._id !== post._id).slice(0, 3)
  // Posts often open with the cover again; showing it twice in a row looks like a mistake.
  const firstImage = post.body.findIndex((b) => b._type === "image")
  const repeatsCover = !!post.cover && (post.body[firstImage] as { url?: string } | undefined)?.url === post.cover.url
  const body = repeatsCover ? post.body.filter((_, i) => i !== firstImage) : post.body
  const headings = post.body.filter((b) => (b as { style?: string }).style === "h2").map((b) => blockText(b))
  const minutes = readingMinutes(post.body)
  const url = `${SITE_URL}/blog/${post.slug}`

  const contents = headings.length >= 3 && (
    <ol className="space-y-1">
      {headings.map((h) => (
        <li key={h}>
          <a href={`#${slugify(h)}`} className="flex min-h-11 items-center py-1.5 leading-snug text-foreground/80 transition-colors hover:text-moss lg:min-h-0">
            {h}
          </a>
        </li>
      ))}
    </ol>
  )

  return (
    <main id="main" className="min-h-screen">
      <JsonLd
        data={[
          breadcrumbs(["Blogu", "/blog"], [post.title, `/blog/${post.slug}`]),
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            inLanguage: "sw",
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            mainEntityOfPage: url,
            ...(post.cover ? { image: [post.cover.url] } : {}),
            author: { "@type": "Person", name: "Ally M. Said", url: SITE_URL },
            publisher: { "@id": ORG_ID },
          },
        ]}
      />
      <div aria-hidden className="reading-progress" />
      <Navigation />
      <article lang="sw">
        <div className="container mx-auto max-w-[84rem] px-4 pb-10 pt-28 sm:px-6 sm:pb-16 sm:pt-36">
        <Link href="/blog" className="inline-flex min-h-11 items-center text-sm font-semibold text-moss hover:underline">
          ← Makala zote
        </Link>
        <header className="mt-4">
          <p className="font-semibold text-moss">
            {post.category && <>{post.category} <span className="text-muted-foreground">· </span></>}
            <time dateTime={post.publishedAt} className="text-muted-foreground">{formatDate(post.publishedAt)}</time>
            <span className="text-muted-foreground"> · Dakika {minutes} za kusoma</span>
          </p>
          <h1 className="mt-5 max-w-6xl font-serif text-[2.6rem] leading-[1.03] tracking-[-0.02em] text-foreground sm:text-6xl lg:text-[5.75rem]">{post.title}</h1>
          <p className="mt-6 max-w-3xl text-xl leading-relaxed text-muted-foreground">{post.excerpt}</p>
          <p className="mt-6 text-sm text-muted-foreground">
            Na <span className="font-semibold text-foreground">Ally M. Said</span>, mwanzilishi wa kindyTech
          </p>
        </header>

        {post.cover && (
          <Image
            src={post.cover.url}
            alt={post.cover.alt}
            width={post.cover.width || 1600}
            height={post.cover.height || 900}
            priority
            sizes="(min-width: 1344px) 1296px, 100vw"
            className="mt-10 h-auto max-h-[42rem] w-full rounded-[1.5rem] object-cover sm:rounded-[2rem] border border-foreground/15"
          />
        )}

        </div>

        <div className="sheet paper pb-14 pt-4 sm:pb-24 sm:pt-12">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        <div className="lg:grid lg:grid-cols-[minmax(0,44rem)_16rem] lg:justify-between lg:gap-14">
          {contents && (
            <details className="group mt-6 rounded-3xl bg-card px-6 py-3 lg:hidden">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                Yaliyomo
                <ChevronDown aria-hidden className="h-5 w-5 text-moss transition-transform group-open:rotate-180" />
              </summary>
              <nav aria-label="Yaliyomo" className="pb-2 pt-1">{contents}</nav>
            </details>
          )}

          <div className="mt-6 min-w-0 lg:mt-0">
            <PortableBody value={body} />
          </div>

          {contents && (
            <nav aria-label="Yaliyomo" className="hidden lg:sticky lg:top-28 lg:mt-7 lg:block lg:max-h-[calc(100dvh-9rem)] lg:self-start lg:overflow-y-auto lg:border-l lg:border-foreground/15 lg:pl-6 lg:text-sm">
              <p className="mb-3 font-semibold text-foreground">Yaliyomo</p>
              {contents}
            </nav>
          )}
        </div>

        <aside className="mt-16 flex flex-col gap-6 border-y border-foreground/20 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-4xl text-foreground">Una mradi? Tuambie.</h2>
            <p className="mt-3 max-w-xl text-lg text-muted-foreground">Tunajenga tovuti, programu za simu na mifumo kwa biashara na taasisi Tanzania na duniani kote.</p>
          </div>
          <Link href="/contact#start" className="inline-flex min-h-12 w-fit shrink-0 items-center gap-2 rounded-full bg-foreground px-8 py-4 font-semibold text-background transition-colors hover:bg-moss hover:text-moss-foreground">
            Anza mradi <ArrowUpRight aria-hidden className="h-5 w-5" />
          </Link>
        </aside>
        <div className="mt-14">
          <NewsletterForm id="newsletter-post" />
        </div>
        </div>
        </div>
      </article>

      {related.length > 0 && (
        <section lang="sw" aria-labelledby="more-title" className="container mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 lg:px-8">
          <h2 id="more-title" className="mb-8 font-serif text-3xl text-foreground sm:text-4xl">
            Makala nyingine
          </h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <li key={p._id} className="flex">
                <div className="flex w-full">
                  <PostCard post={p} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Footer />
    </main>
  )
}
