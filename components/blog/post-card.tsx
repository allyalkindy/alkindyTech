import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { formatDate, type PostSummary } from "@/lib/blog"

export function PostCard({ post, featured = false, priority = false }: { post: PostSummary; featured?: boolean; priority?: boolean }) {
  return (
    <article className={`group w-full ${featured ? "grid items-center gap-6 lg:grid-cols-[1.45fr_1fr] lg:gap-14" : "flex flex-col"}`}>
      <Link href={`/blog/${post.slug}`} className="block overflow-hidden rounded-[2rem] bg-muted" tabIndex={-1} aria-hidden>
        <span className="relative block aspect-[16/10]">
          {post.cover ? (
            <Image
              src={post.cover.url}
              alt=""
              fill
              priority={priority}
              sizes={featured ? "(min-width: 1024px) 780px, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-serif text-4xl italic text-primary">kindyTech</span>
          )}
        </span>
      </Link>
      <div className={`flex flex-1 flex-col ${featured ? "" : "pt-5"}`}>
        <p className="text-muted-foreground">
          {post.category && <>{post.category}, </>}
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        </p>
        <h2 className={`mt-3 font-serif leading-[1.08] tracking-[-0.01em] text-foreground ${featured ? "text-4xl lg:text-[3.4rem]" : "text-2xl"}`}>
          <Link href={`/blog/${post.slug}`} className="decoration-2 underline-offset-[6px] hover:underline">
            {post.title}
          </Link>
        </h2>
        <p className={`mt-4 leading-relaxed text-muted-foreground ${featured ? "text-lg" : ""}`}>{post.excerpt}</p>
        <Link href={`/blog/${post.slug}`} aria-label={`Soma zaidi: ${post.title}`} className="mt-4 inline-flex min-h-11 w-fit items-center gap-1.5 font-semibold text-foreground underline decoration-2 underline-offset-[6px]">
          Soma zaidi <ArrowUpRight aria-hidden className="h-5 w-5" />
        </Link>
      </div>
    </article>
  )
}
