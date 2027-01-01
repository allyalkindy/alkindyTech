// Keeps the codeMe app on the phone so it opens without internet. It stores the
// page and its files, never anything from /api/: marks made offline are kept by
// the app itself and sent later.

const CACHE = "codeme-v2"
const PAGE = "/solutions/codeme/app"

// Only files with a fingerprint in their name can be kept: a new version always
// gets a new name. Anything else (as on a developer's computer) comes fresh.
const fixed = (path) => path.startsWith("/_next/static/") && /[0-9a-f]{12,}/.test(path)

const filesOf = async (page) => Array.from((await page.text()).matchAll(/static\/(?:chunks|css|media)\/[^"'\\\s?)]+\.(?:js|css|woff2)/g), (m) => `/_next/${m[0]}`).filter(fixed)

// Saves a page with every file it names. Files of the page it replaces stay one
// turn longer, because that page may be open right now.
async function keep(response) {
  const cache = await caches.open(CACHE)
  const before = await cache.match(PAGE)
  const files = new Set(await filesOf(response.clone()))
  await Promise.all(Array.from(files, async (f) => (await cache.match(f)) || cache.add(f)))
  if (before) for (const f of await filesOf(before)) files.add(f)
  await cache.put(PAGE, response)
  for (const request of await cache.keys()) {
    const path = new URL(request.url).pathname
    if (path.startsWith("/_next/") && !files.has(path)) await cache.delete(request)
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(fetch(PAGE, { cache: "no-cache" }).then((r) => (r.ok ? keep(r) : Promise.reject(new Error("page")))))
  self.skipWaiting()
})
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const old = (await caches.keys()).filter((name) => name.startsWith("codeme-") && name !== CACHE)
      await Promise.all(old.map((name) => caches.delete(name)))
      await self.clients.claim()
      // A page opened by an older worker may be running old files: open it again.
      if (old.length) for (const page of await self.clients.matchAll({ type: "window" })) page.navigate(page.url).catch(() => {})
    })(),
  )
})

self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== "GET" || url.origin !== location.origin) return
  if (request.mode === "navigate" && url.pathname === PAGE) {
    event.respondWith(
      (async () => {
        // The saved page opens at once, with no wait for the network, and the
        // latest one is fetched for next time. On a developer's computer the
        // files have no fingerprints, so there the network always comes first.
        const saved = await caches.match(PAGE)
        if (saved && (await filesOf(saved.clone())).length) {
          event.waitUntil(fetch(PAGE, { cache: "no-cache" }).then((r) => r.ok && keep(r)).catch(() => {}))
          return saved
        }
        try {
          const fresh = await fetch(request, { signal: AbortSignal.timeout(5000) })
          if (fresh.ok) event.waitUntil(keep(fresh.clone()).catch(() => {}))
          return fresh.ok ? fresh : (await caches.match(PAGE)) || fresh
        } catch {
          return (await caches.match(PAGE)) || Response.error()
        }
      })(),
    )
  } else if (fixed(url.pathname)) {
    event.respondWith(caches.match(request).then((saved) => saved || fetch(request)))
  }
})
