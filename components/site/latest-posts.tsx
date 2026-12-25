import { getPosts } from "@/lib/blog"
import { FeaturedPost, PostRows } from "@/components/blog/post-card"
import { Heading } from "./heading"
import { MoreLink } from "./more-link"

// Shows nothing until there is a post, so the home page never has an empty block.
export async function LatestPosts() {
  const posts = (await getPosts(3)).slice(0, 3)
  if (!posts.length) return null
  return (
    <section id="blog" lang="sw" className="sheet paper section-y">
      <div className="container mx-auto max-w-[84rem] px-4 sm:px-6">
        <Heading title="Makala mpya" accent="kila wiki.">
          Mbinu na ushauri kuhusu tovuti, teknolojia na biashara Tanzania.
        </Heading>
        <div className="mt-10 sm:mt-14">
          <FeaturedPost post={posts[0]} />
          <PostRows posts={posts.slice(1)} className="mt-10" />
        </div>
        <MoreLink href="/blog">Makala zote</MoreLink>
      </div>
    </section>
  )
}
