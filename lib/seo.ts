import type { Metadata } from "next"

// The host redirects kindytech.tech to www, so www is the one address search engines should keep.
export const SITE_URL = "https://www.kindytech.tech"
export const SITE_NAME = "kindyTech"
const SHARE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "kindyTech: websites, apps, software, AI and automation" }
export const ORG_ID = `${SITE_URL}/#business`
export const FOUNDER_ID = `${SITE_URL}/#founder`

// Next replaces a layout's openGraph wholesale, so every page needs its own
// or shared links would all show the home page's title.
export function withSocial(meta: Metadata): Metadata {
  const title = typeof meta.title === "string" ? meta.title : ""
  const description = typeof meta.description === "string" ? meta.description : undefined
  const path = typeof meta.alternates?.canonical === "string" ? meta.alternates.canonical : "/"
  return {
    ...meta,
    openGraph: { title: `${title} | ${SITE_NAME}`, description, url: path, siteName: SITE_NAME, type: "website", locale: "en_US", images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title: `${title} | ${SITE_NAME}`, description, images: [SHARE_IMAGE.url] },
  }
}

export const breadcrumbs = (...trail: [name: string, path: string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"], ...trail].map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: `${SITE_URL}${path}`,
  })),
})
