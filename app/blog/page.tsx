import type { Metadata } from "next"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { JsonLd } from "@/components/site/json-ld"
import { FeaturedPost, PostRows } from "@/components/blog/post-card"
import { NewsletterForm } from "@/components/blog/newsletter-form"
import { ArrowDown } from "lucide-react"
import Link from "next/link"
import { readArticle } from "@/lib/article"
import { getPost, getPosts } from "@/lib/blog"
import { breadcrumbs, SITE_URL, SITE_NAME } from "@/lib/seo"

const title = "Blogu: Tovuti, SEO na Teknolojia kwa Biashara Tanzania"
const description = "Makala mpya kila wiki kuhusu tovuti, kupatikana kwenye Google, programu za simu na zana za kisasa kwa biashara na taasisi za Tanzania."

export async function generateMetadata(): Promise<Metadata> {
  const posts = await getPosts()
  return {
    title,
    description,
    alternates: { canonical: "/blog", types: { "application/rss+xml": "/feed.xml" } },
    // An empty blog is a thin page; keep it out of search until there is a post.
    robots: posts.length ? undefined : { index: false, follow: true },
    openGraph: { title: `${title} | ${SITE_NAME}`, description, url: "/blog", siteName: SITE_NAME, type: "website", locale: "sw_TZ", images: [{ url: "/opengraph-image", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: `${title} | ${SITE_NAME}`, description, images: ["/opengraph-image"] },
  }
}

export default async function BlogPage() {
  const posts = await getPosts()
  const [first, ...rest] = posts
  const latest = first ? await getPost(first.slug) : null
  const chapters = latest ? readArticle(latest.body).chapters.filter((c) => !c.closing) : []
  return (
    <main id="main" className="min-h-screen">
      <JsonLd data={[breadcrumbs(["Blogu", "/blog"]), { "@context": "https://schema.org", "@type": "Blog", name: `${SITE_NAME} Blogu`, url: `${SITE_URL}/blog`, inLanguage: "sw" }]} />
      <Navigation />
      <div lang="sw">
        <header className="container mx-auto max-w-[84rem] px-4 pt-24 sm:px-6 sm:pt-28">
          {/* Set like the name at the top of a newspaper. */}
          <h1 className="font-serif text-foreground">
            <span className="hero-rise block text-[clamp(6rem,27.5vw,24rem)] leading-[0.8] tracking-[-0.055em] max-sm:-ml-1">Makala</span>
            <span className="hero-rise mt-6 block text-[clamp(1.9rem,4.4vw,4rem)] italic leading-[1.05] tracking-[-0.015em] text-primary sm:mt-9" style={{ animationDelay: "0.1s" }}>
              {" "}za teknolojia na biashara.
            </span>
          </h1>
          <p className="hero-rise mt-5 max-w-2xl pb-10 text-lg leading-relaxed text-muted-foreground sm:pb-14 sm:text-xl" style={{ animationDelay: "0.18s" }}>
            Mbinu za kupata wateja mtandaoni, tovuti, programu na zana za kisasa kwa biashara za Tanzania. Makala mpya kila wiki.
          </p>
          {first && <FeaturedPost post={first} priority />}
        </header>

        <div className="sheet paper mt-6 py-14 sm:mt-10 sm:py-24">
          <div className="container mx-auto max-w-[84rem] space-y-16 px-4 sm:space-y-28 sm:px-6">
            {!first && <p className="text-xl text-muted-foreground">Makala ya kwanza inakuja hivi karibuni. Jiunge na jarida hapa chini ili uipate kwanza.</p>}

            {first && chapters.length >= 3 && (
              <section aria-labelledby="inside-title" className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
                <h2 id="inside-title" className="font-serif text-[2.75rem] leading-[1.03] tracking-[-0.015em] text-foreground sm:text-6xl">Ndani ya makala ya wiki hii</h2>
                <ul className="border-b-2 border-foreground">
                  {chapters.map((c) => (
                    <li key={c.id} className="border-t-2 border-foreground">
                      <Link href={`/blog/${first.slug}#${c.id}`} className="group flex items-center justify-between gap-6 py-5 font-serif text-[1.55rem] leading-tight text-foreground transition-colors hover:text-primary sm:py-6 sm:text-[2.1rem]">
                        {c.title}
                        <ArrowDown aria-hidden className="h-6 w-6 shrink-0 transition-transform group-hover:translate-y-1" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {rest.length > 0 && (
              <section aria-labelledby="earlier-title">
                <h2 id="earlier-title" className="mb-8 font-serif text-[2.75rem] leading-[1.03] tracking-[-0.015em] text-foreground sm:mb-12 sm:text-6xl">Makala zilizopita</h2>
                <PostRows posts={rest} />
              </section>
            )}

            <NewsletterForm preview={first} />
          </div>
        </div>
      </div>
      <Footer />
    </main>
  )
}
