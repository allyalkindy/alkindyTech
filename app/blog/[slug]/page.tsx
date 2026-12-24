import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowUpRight } from "lucide-react"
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
  const headings = post.body.filter((b) => (b as { style?: string }).style === "h2").map((b) => blockText(b))
  const minutes = readingMinutes(post.body)
  const url = `${SITE_URL}/blog/${post.slug}`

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
      <Navigation />
      <article lang="sw" className="container mx-auto max-w-3xl px-4 pb-16 pt-32 sm:px-6 sm:pt-44">
        <Link href="/blog" className="inline-flex min-h-11 items-center text-sm font-semibold text-moss hover:underline">
          ← Makala zote
        </Link>
        <header className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-moss">
            {post.category && <>{post.category} <span className="text-muted-foreground">· </span></>}
            <time dateTime={post.publishedAt} className="text-muted-foreground">{formatDate(post.publishedAt)}</time>
            <span className="text-muted-foreground"> · Dakika {minutes} za kusoma</span>
          </p>
          <h1 className="mt-5 font-serif text-[2.4rem] leading-[1.1] text-foreground sm:text-5xl lg:text-6xl">{post.title}</h1>
          <p className="mt-6 text-xl leading-relaxed text-muted-foreground">{post.excerpt}</p>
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
            sizes="(min-width: 768px) 768px, 100vw"
            className="mt-10 h-auto w-full rounded-[2rem] border border-white/10"
          />
        )}

        {headings.length >= 3 && (
          <nav aria-label="Yaliyomo" className="glass mt-10 rounded-3xl p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-moss">Yaliyomo</p>
            <ol className="mt-3 space-y-1">
              {headings.map((h) => (
                <li key={h}>
                  <a href={`#${slugify(h)}`} className="inline-flex min-h-11 items-center text-foreground/85 hover:text-moss">
                    {h}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="mt-6">
          <PortableBody value={post.body} />
        </div>

        <aside className="glass glass-deep mt-14 rounded-[2rem] p-7 sm:p-9">
          <h2 className="font-serif text-3xl text-foreground">Una mradi? Tuambie.</h2>
          <p className="mt-3 text-muted-foreground">Tunajenga tovuti, programu za simu na mifumo kwa biashara na taasisi Tanzania na duniani kote.</p>
          <Link href="/contact#start" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-moss px-7 py-3 font-semibold text-moss-foreground">
            Anza mradi <ArrowUpRight className="h-4 w-4" />
          </Link>
        </aside>
      </article>

      <div lang="sw" className="container mx-auto max-w-3xl px-4 sm:px-6">
        <NewsletterForm id="newsletter-post" />
      </div>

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
