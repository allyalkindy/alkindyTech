import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { formatDate, type PostSummary } from "@/lib/blog"

export function PostCard({ post, featured = false, priority = false }: { post: PostSummary; featured?: boolean; priority?: boolean }) {
  return (
    <article className={`glass spot group rounded-[2rem] p-3 ${featured ? "lg:grid lg:grid-cols-2 lg:gap-6" : "flex flex-col"}`}>
      <Link href={`/blog/${post.slug}`} className="block overflow-hidden rounded-[1.4rem] border border-white/10 bg-card" tabIndex={-1} aria-hidden>
        <span className={`relative block ${featured ? "aspect-[16/10] lg:h-full" : "aspect-[16/9]"}`}>
          {post.cover ? (
            <Image
              src={post.cover.url}
              alt=""
              fill
              priority={priority}
              sizes={featured ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
              className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-serif text-4xl italic text-primary/60">kindyTech</span>
          )}
        </span>
      </Link>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-5 lg:px-5 lg:py-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-moss">
          {post.category && <>{post.category} <span className="text-muted-foreground">· </span></>}
          <time dateTime={post.publishedAt} className="text-muted-foreground">{formatDate(post.publishedAt)}</time>
        </p>
        <h2 className={`mt-3 font-serif text-foreground ${featured ? "text-3xl sm:text-4xl" : "text-2xl"}`}>
          <Link href={`/blog/${post.slug}`} className="hover:text-moss">
            {post.title}
          </Link>
        </h2>
        <p className="mt-3 flex-1 leading-relaxed text-muted-foreground">{post.excerpt}</p>
        <Link href={`/blog/${post.slug}`} className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-foreground group-hover:text-moss">
          Soma zaidi <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  )
}
