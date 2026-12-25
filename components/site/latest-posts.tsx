import { getPosts } from "@/lib/blog"
import { PostCard } from "@/components/blog/post-card"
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
          {posts.length === 1 ? (
            <PostCard post={posts[0]} featured />
          ) : (
            <ul className={`grid gap-6 sm:grid-cols-2 ${posts.length > 2 ? "lg:grid-cols-3" : ""}`}>
              {posts.map((p) => (
                <li key={p._id} className="flex">
                  <div className="flex w-full">
                    <PostCard post={p} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <MoreLink href="/blog">Makala zote</MoreLink>
      </div>
    </section>
  )
}
