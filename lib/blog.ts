import type { PortableTextBlock } from "@portabletext/types"
import { sanity } from "./sanity"

export const BLOG_TAG = "post"

export interface PostImage {
  url: string
  alt: string
  width: number
  height: number
}

export interface PostSummary {
  _id: string
  title: string
  slug: string
  excerpt: string
  publishedAt: string
  updatedAt: string
  category: string | null
  cover: PostImage | null
}

export interface Post extends PostSummary {
  seoTitle: string | null
  seoDescription: string | null
  body: PortableTextBlock[]
}

const summary = `_id, title, "slug": slug.current, excerpt, publishedAt, "updatedAt": _updatedAt,
  "category": category->title,
  "cover": coverImage{ "url": asset->url, "alt": coalesce(alt, ""), "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height }`

const live = `_type == "post" && defined(slug.current) && defined(publishedAt) && publishedAt <= now()`

type Fetch = { fresh?: boolean }

async function query<T>(q: string, params: Record<string, unknown>, fresh?: boolean): Promise<T | null> {
  if (!sanity) return null
  try {
    return await sanity.fetch<T>(q, params, fresh ? { cache: "no-store" } : { next: { revalidate: 3600, tags: [BLOG_TAG] } })
  } catch (err) {
    console.error("SANITY_FETCH_FAILED:", err instanceof Error ? err.message : err)
    return null
  }
}

// A cover without an uploaded image comes back as an object of nulls.
const clean = <T extends PostSummary>(p: T): T => ({ ...p, cover: p.cover?.url ? p.cover : null }) as T

export async function getPosts(limit = 50): Promise<PostSummary[]> {
  const rows = await query<PostSummary[]>(`*[${live}] | order(publishedAt desc)[0...$limit]{${summary}}`, { limit })
  return (rows ?? []).map(clean)
}

export async function getPost(slug: string, { fresh }: Fetch = {}): Promise<Post | null> {
  const row = await query<Post>(
    `*[${live} && slug.current == $slug][0]{${summary}, seoTitle, seoDescription,
      body[]{ ..., _type == "image" => { ..., "url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height } }}`,
    { slug },
    fresh,
  )
  return row ? clean(row) : null
}

export async function getSlugs(): Promise<string[]> {
  const rows = await query<{ slug: string }[]>(`*[${live}]{ "slug": slug.current }`, {})
  return (rows ?? []).map((r) => r.slug)
}

// Plain text of a body, for reading time and the table of contents.
export const blockText = (b: PortableTextBlock) =>
  Array.isArray((b as { children?: unknown }).children)
    ? ((b as { children: { text?: string }[] }).children.map((c) => c.text ?? "").join(""))
    : ""

export const readingMinutes = (body: PortableTextBlock[]) =>
  Math.max(1, Math.round(body.map(blockText).join(" ").split(/\s+/).filter(Boolean).length / 200))

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("sw-TZ", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Dar_es_Salaam" }).format(new Date(iso))

/** "WiFi ya Umma: Biashara na Usalama" is set as a title with a line under it. */
export function splitTitle(title: string): [string, string | null] {
  const m = /^(.{3,60}?)\s*:\s+(.+)$/.exec(title)
  return m ? [m[1], m[2]] : [title, null]
}
