import { NextResponse, after } from "next/server"
import { revalidateTag } from "next/cache"
import { isValidSignature, SIGNATURE_HEADER_NAME } from "@sanity/webhook"
import { BLOG_TAG, getPost } from "@/lib/blog"
import { sendPostNewsletter } from "@/lib/newsletter"
import { pingIndexNow } from "@/lib/indexnow"

export const runtime = "nodejs"

// Sanity calls this when a post is published or changed. The request is
// signed with a shared secret, so only Sanity can trigger it.
// Webhook projection: { "slug": slug.current, sendNewsletter }
export async function POST(req: Request) {
  const secret = process.env.SANITY_WEBHOOK_SECRET
  if (!secret) return NextResponse.json({ error: "Not configured" }, { status: 503 })

  const raw = await req.text()
  const signature = req.headers.get(SIGNATURE_HEADER_NAME) ?? ""
  if (!(await isValidSignature(raw, signature, secret))) return NextResponse.json({ error: "Invalid signature" }, { status: 401 })

  let body: { slug?: string; sendNewsletter?: boolean } = {}
  try {
    body = JSON.parse(raw)
  } catch {}

  revalidateTag(BLOG_TAG, { expire: 0 })

  if (body.slug) {
    const path = `/blog/${body.slug}`
    after(() => pingIndexNow([path, "/blog"]))
  }

  if (body.sendNewsletter && body.slug) {
    const slug = body.slug
    // Runs after the response, so Sanity's webhook doesn't time out on a long list.
    after(async () => {
      const post = await getPost(slug, { fresh: true })
      if (post) console.log("NEWSLETTER_RESULT:", JSON.stringify(await sendPostNewsletter(post)))
    })
  }
  return NextResponse.json({ ok: true })
}
