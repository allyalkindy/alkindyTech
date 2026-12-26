import { SITE_URL } from "@/lib/seo"

// Not a secret: IndexNow asks for the same key to be readable at /<key>.txt,
// which proves the message comes from this site.
const KEY = "0228c8ee4dd0e31c71156e4a8dc4cf63"

/** Tells Bing, Yandex and other IndexNow search engines that pages changed. Google does not take part. */
export async function pingIndexNow(paths: string[]) {
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key: KEY,
        keyLocation: `${SITE_URL}/${KEY}.txt`,
        urlList: paths.map((path) => `${SITE_URL}${path}`),
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) console.error("INDEXNOW_FAILED:", res.status)
  } catch (error) {
    console.error("INDEXNOW_FAILED:", error)
  }
}
