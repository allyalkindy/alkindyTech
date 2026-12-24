import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { solutions } from "@/lib/solutions";
import { getPosts } from "@/lib/blog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts(500);
  const pages = ["", "/services", "/work", "/about", "/contact", "/solutions", ...solutions.filter((s) => s.status === "live").map((s) => s.href), "/tools/saver"];
  return [
    ...pages.map((path) => ({ url: `${SITE_URL}${path}` })),
    // The blog only goes in the sitemap once it has posts (an empty one is noindex).
    ...(posts.length ? [{ url: `${SITE_URL}/blog` }] : []),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.updatedAt })),
    { url: `${SITE_URL}/privacy` },
  ];
}
