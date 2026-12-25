import type { Metadata } from "next"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { PageHero } from "@/components/site/page-hero"
import { JsonLd } from "@/components/site/json-ld"
import { PostCard } from "@/components/blog/post-card"
import { NewsletterForm } from "@/components/blog/newsletter-form"
import { getPosts } from "@/lib/blog"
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
  return (
    <main id="main" className="min-h-screen">
      <JsonLd data={[breadcrumbs(["Blogu", "/blog"]), { "@context": "https://schema.org", "@type": "Blog", name: `${SITE_NAME} Blogu`, url: `${SITE_URL}/blog`, inLanguage: "sw" }]} />
      <Navigation />
      <div lang="sw">
        <PageHero title="Makala za" accent="teknolojia na biashara.">
          Mbinu za kupata wateja mtandaoni, tovuti, programu na zana za kisasa kwa biashara za Tanzania. Makala mpya kila wiki.
        </PageHero>

        <div className="sheet paper py-10 sm:py-20">
        <div className="container mx-auto max-w-[84rem] space-y-14 px-4 sm:space-y-24 sm:px-6">
          {first ? (
            <>
              <PostCard post={first} featured priority />
              {rest.length > 0 && (
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((p) => (
                    <li key={p._id} className="flex">
                      <div className="flex w-full">
                        <PostCard post={p} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="text-xl text-muted-foreground">Makala ya kwanza inakuja hivi karibuni. Jiunge na jarida hapa chini ili uipate kwanza.</p>
          )}
          <NewsletterForm />
        </div>
        </div>
      </div>
      <Footer />
    </main>
  )
}
