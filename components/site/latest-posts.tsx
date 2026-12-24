import { getPosts } from "@/lib/blog"
import { PostCard } from "@/components/blog/post-card"
import { Heading } from "./heading"
import { MoreLink } from "./more-link"

// Shows nothing until there is a post, so the home page never has an empty block.
export async function LatestPosts() {
  const posts = (await getPosts(3)).slice(0, 3)
  if (!posts.length) return null
  return (
    <section id="blog" lang="sw" className="py-20 sm:py-28">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Heading eyebrow="Blogu" title="Makala mpya" accent="kila wiki.">
          Mbinu na ushauri kuhusu tovuti, teknolojia na biashara Tanzania.
        </Heading>
        <ul className="mt-10 grid gap-6 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <li key={p._id} className="flex">
              <div className="flex w-full">
                <PostCard post={p} />
              </div>
            </li>
          ))}
        </ul>
        <MoreLink href="/blog">Makala zote</MoreLink>
      </div>
    </section>
  )
}
