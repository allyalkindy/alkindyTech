import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Morph } from "@/components/site/morph"
import { formatDate, splitTitle, type PostSummary } from "@/lib/blog"

function Meta({ post }: { post: PostSummary }) {
  return (
    <>
      {post.category && <>{post.category}, </>}
      <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
    </>
  )
}

/** The newest article as a cover. Its photo becomes the opening of the article. */
export function FeaturedPost({ post, priority = false }: { post: PostSummary; priority?: boolean }) {
  const [title, subtitle] = splitTitle(post.title)
  return (
    <article className="group relative isolate flex min-h-[34rem] flex-col justify-end overflow-hidden rounded-[2rem] bg-[#0A0B10] p-6 text-white sm:min-h-[min(46rem,82svh)] sm:rounded-[3rem] sm:p-12">
      {post.cover && (
        <Morph name={`post-${post.slug}`}>
          <div className="absolute inset-0 -z-10 overflow-hidden rounded-[2rem] sm:rounded-[3rem]">
            <Image
              src={post.cover.url}
              alt=""
              fill
              priority={priority}
              sizes="(min-width: 1344px) 1296px, 100vw"
              className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
            />
          </div>
        </Morph>
      )}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0A0B10]/90 via-[#0A0B10]/65 to-[#0A0B10]/15 sm:via-[#0A0B10]/45 sm:to-transparent" />
      <p className="text-white/90"><Meta post={post} /></p>
      <h2 className="mt-3 font-serif leading-[0.98] tracking-[-0.02em]">
        {/* The link covers the whole picture. */}
        <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 after:rounded-[2rem] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-4 focus-visible:after:-outline-offset-8 focus-visible:after:outline-[#C6F432] sm:after:rounded-[3rem]">
          <span className="block max-w-[12em] text-[clamp(2.7rem,7vw,6.5rem)]">{title}</span>
          {subtitle && <><span className="sr-only">: </span><span className="mt-3 block text-[clamp(1.5rem,2.8vw,2.5rem)] italic leading-[1.12] tracking-[-0.01em]">{subtitle}</span></>}
        </Link>
      </h2>
      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <p className="max-w-2xl text-lg leading-relaxed text-white/90">{post.excerpt}</p>
        <span aria-hidden className="inline-flex min-h-14 w-fit shrink-0 items-center gap-2 rounded-full bg-[#C6F432] px-7 text-lg font-semibold text-[#0A0B10] transition-transform duration-300 group-hover:-translate-y-1">
          Soma makala <ArrowUpRight className="h-5 w-5" />
        </span>
      </div>
    </article>
  )
}

/** Earlier articles, one under another. */
export function PostRows({ posts, className = "" }: { posts: PostSummary[]; className?: string }) {
  if (!posts.length) return null
  return (
    <ul className={`border-b-2 border-foreground ${className}`}>
      {posts.map((post) => (
        <li key={post._id} className="group relative grid grid-cols-[1fr_6.5rem] items-center gap-x-6 border-t-2 border-foreground py-6 sm:grid-cols-[1fr_16rem] sm:gap-x-12 sm:py-9">
          <div>
            <p className="text-muted-foreground"><Meta post={post} /></p>
            <h3 className="mt-2 font-serif text-[1.65rem] leading-[1.08] tracking-[-0.01em] text-foreground sm:text-[2.6rem]">
              <Link href={`/blog/${post.slug}`} className="decoration-[3px] underline-offset-[6px] after:absolute after:inset-0 group-hover:underline">{post.title}</Link>
            </h3>
            <p className="mt-3 hidden max-w-2xl text-lg leading-relaxed text-muted-foreground sm:block">{post.excerpt}</p>
          </div>
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted sm:aspect-[16/11] sm:rounded-3xl">
            {post.cover && <Image src={post.cover.url} alt="" fill sizes="(min-width: 640px) 256px, 104px" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
          </div>
        </li>
      ))}
    </ul>
  )
}
