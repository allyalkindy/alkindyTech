import { solutions } from "@/lib/solutions"
import { breadcrumbs, ORG_ID, SITE_URL } from "@/lib/seo"
import { JsonLd } from "./json-ld"

export function SolutionJsonLd({ slug }: { slug: string }) {
  const s = solutions.find((x) => x.slug === slug)
  if (!s) return null
  return (
    <JsonLd
      data={[
        {
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: s.title,
          description: s.description,
          url: `${SITE_URL}${s.href}`,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any",
          browserRequirements: "Requires JavaScript",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          provider: { "@id": ORG_ID },
        },
        breadcrumbs(["Solutions", "/solutions"], [s.title, s.href]),
      ]}
    />
  )
}
