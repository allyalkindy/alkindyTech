import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { solutions } from "@/lib/solutions";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/services", "/work", "/about", "/contact", "/solutions", ...solutions.filter((s) => s.status === "live").map((s) => s.href), "/tools/saver"];
  return pages.map((path) => ({ url: `${SITE_URL}${path}` }));
}
