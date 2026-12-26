import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Newsreader } from "next/font/google"
import { ArrowDown, ArrowLeft, ArrowUpRight } from "lucide-react"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { JsonLd } from "@/components/site/json-ld"
import { Morph } from "@/components/site/morph"
import { ChapterView, Parts } from "@/components/blog/portable-body"
import { ReaderDock } from "@/components/blog/reader-dock"
import { Share } from "@/components/blog/share"
import { PostRows } from "@/components/blog/post-card"
import { NewsletterForm } from "@/components/blog/newsletter-form"
import { readArticle } from "@/lib/article"
import { formatDate, getPost, getPosts, getSlugs, readingMinutes, splitTitle } from "@/lib/blog"
import { breadcrumbs, FOUNDER_ID, ORG_ID, SITE_NAME, SITE_URL } from "@/lib/seo"

// A typeface drawn for long reading; only article pages load it.
const read = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-read", display: "swap" })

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
  const article = readArticle(body)
  const minutes = readingMinutes(post.body)
  const url = `${SITE_URL}/blog/${post.slug}`
  const [title, subtitle] = splitTitle(post.title)
  const contents = article.chapters.map(({ id, title, kicker }) => ({ id, title, kicker }))
  // "1. Naweza kuanza biashara?" in the introduction leads to "Sehemu ya 1".
  const targets = [1, 2, 3, 4].map((n) => article.chapters.find((c) => c.kicker?.endsWith(` ${n}`))?.id ?? "")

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
            author: { "@type": "Person", "@id": FOUNDER_ID, name: "Ally M. Said", url: `${SITE_URL}/about` },
            publisher: { "@id": ORG_ID },
          },
        ]}
      />
      <Navigation />
      <article lang="sw" className={read.variable}>
        <header className="relative isolate flex min-h-[36rem] flex-col justify-end overflow-hidden pb-20 pt-32 sm:pb-24 [height:100svh] [max-height:75rem]">
          {post.cover ? (
            <Morph name={`post-${post.slug}`}>
              <div className="absolute inset-0 -z-10 overflow-hidden">
                <Image src={post.cover.url} alt={post.cover.alt} fill priority quality={82} sizes="100vw" className="reader-cover object-cover" />
              </div>
            </Morph>
          ) : (
            <Image src="/assets/art/ribbon.jpg" alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
          )}
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0A0B10] via-[#0A0B10]/55 to-[#0A0B10]/25" />

          <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
            <Link href="/blog" className="hero-rise inline-flex min-h-11 items-center gap-2 font-semibold text-white hover:underline">
              <ArrowLeft aria-hidden className="h-5 w-5" /> Makala zote
            </Link>
            <h1 className="mt-3 font-serif text-white [text-shadow:0_2px_40px_rgb(10_11_16/0.55)]">
              <span className={`hero-rise block max-w-[11em] leading-[0.94] tracking-[-0.03em] ${title.length > 34 ? "text-[clamp(2.7rem,6.4vw,6.4rem)]" : "text-[clamp(3.4rem,min(10vw,17svh),9.5rem)]"}`}>
                {title}
              </span>
              {subtitle && (
                <>
                  <span className="sr-only">: </span>
                  <span className="hero-rise mt-4 block max-w-[20em] text-[clamp(1.75rem,3.6vw,3.3rem)] italic leading-[1.1] tracking-[-0.01em] sm:mt-6" style={{ animationDelay: "0.12s" }}>{subtitle}</span>
                </>
              )}
            </h1>
            <p className="hero-rise mt-7 text-lg text-white/90" style={{ animationDelay: "0.22s" }}>
              {post.category && <>{post.category}, </>}
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>. Dakika {minutes} za kusoma.
            </p>
          </div>
        </header>

        <div data-reader className="reader sheet paper z-10 -mt-10 !animate-none pb-14 sm:pb-24">
          <div className="px-4 sm:px-6">
            <div data-reader-text className="reader-text pt-16 sm:pt-28">
              <p className="reader-out !mt-0 font-serif !text-[1.8rem] !leading-[1.24] tracking-[-0.01em] sm:!text-[2.6rem] sm:!leading-[1.18]">{post.excerpt}</p>
              <p className="reader-out flex items-center gap-4 border-b border-foreground/20 pb-10 font-sans !text-base !leading-snug text-muted-foreground">
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[#C6F432]">
                  <Image src="/assets/founder.webp" alt="" fill sizes="112px" className="object-cover object-top" />
                </span>
                <span>Na <strong className="text-foreground">Ally M. Said</strong><br />Mwanzilishi wa kindyTech</span>
              </p>

              <Parts parts={article.intro} targets={targets} />

              {contents.length >= 3 && (
                <nav data-skip aria-labelledby="contents-title" className="reader-out mt-16">
                  <p id="contents-title" className="!mb-3 font-sans !text-base font-semibold text-muted-foreground">Ndani ya makala hii</p>
                  <ol className="reader-rows !my-0">
                    {contents.map((c) => (
                      <li key={c.id} className="border-t border-foreground/20 first:border-t-0">
                        <a href={`#${c.id}`} className="group flex items-center justify-between gap-6 py-4 font-serif text-[1.45rem] leading-tight transition-colors hover:text-primary sm:text-[1.8rem]">
                          {c.title}
                          <ArrowDown aria-hidden className="h-6 w-6 shrink-0 transition-transform group-hover:translate-y-1" />
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {article.chapters.map((c) => <ChapterView key={c.id} chapter={c} />)}
            </div>

            <div className="mx-auto mt-20 max-w-[70rem] sm:mt-28">
              <section aria-labelledby="share-title" className="grid gap-6 border-t-2 border-foreground pt-10 lg:grid-cols-[1fr_auto] lg:items-end">
                <h2 id="share-title" className="max-w-[14em] font-serif text-[2.4rem] leading-[1.04] tracking-[-0.015em] text-foreground sm:text-6xl">Unamjua mtu anayehitaji kusoma hii?</h2>
                <Share title={post.title} url={url} />
              </section>

              <div className="mt-16 sm:mt-24">
                <NewsletterForm id="newsletter-post" preview={post} />
              </div>

              <aside className="mt-16 flex flex-col gap-6 sm:mt-20 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-serif text-4xl text-foreground sm:text-5xl">Una mradi? Tuambie.</h2>
                  <p className="mt-3 max-w-xl text-lg text-muted-foreground">Tunajenga tovuti, programu za simu na mifumo kwa biashara na taasisi Tanzania na duniani kote.</p>
                </div>
                <Link href="/contact#start" className="inline-flex min-h-14 w-fit shrink-0 items-center gap-2 rounded-full bg-foreground px-8 font-semibold text-background transition-opacity hover:opacity-85">
                  Anza mradi <ArrowUpRight aria-hidden className="h-5 w-5" />
                </Link>
              </aside>
            </div>
          </div>
        </div>
        <ReaderDock chapters={contents} minutes={minutes} />
      </article>

      {related.length > 0 && (
        <section lang="sw" aria-labelledby="more-title" className="container mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 lg:px-8">
          <h2 id="more-title" className="mb-8 font-serif text-3xl text-foreground sm:text-4xl">
            Makala nyingine
          </h2>
          <PostRows posts={related} />
        </section>
      )}
      <Footer />
    </main>
  )
}
