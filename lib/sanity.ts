import { createClient } from "@sanity/client"
import { createImageUrlBuilder } from "@sanity/image-url"

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production"

// Until the Sanity project exists the blog simply shows its empty state.
export const sanityConfigured = Boolean(projectId)

// The dataset is public, so reading needs no token.
export const sanity = projectId ? createClient({ projectId, dataset, apiVersion: "2025-01-01", useCdn: false }) : null

const builder = projectId ? createImageUrlBuilder({ projectId, dataset }) : null

export const imageUrl = (source: unknown, width: number) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  builder ? (builder.image(source as any).width(width).auto("format").fit("max").url() as string) : ""
