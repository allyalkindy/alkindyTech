import type { Metadata } from "next"
import { withSocial } from "@/lib/seo";
import { Navigation } from "@/components/sections/navigation";
import { Footer } from "@/components/sections/footer";
import { PdfReaderExperience } from "@/components/solutions/pdf-reader/experience";

import { SolutionJsonLd } from "@/components/site/solution-json-ld";

export const metadata: Metadata = withSocial({
  title: "Online PDF Reader with Page-Turn Effect",
  description:
    "Read a PDF like a real book with a page-turn animation: two pages on a big screen, one on your phone. Free, and nothing is uploaded anywhere.",
  alternates: {
    canonical: "/solutions/pdf-reader",
  },
});

export default function PdfReaderPage() {
  return (
    <main id="main" className="min-h-screen">
      <SolutionJsonLd slug="pdf-reader" />
      <Navigation />
      <PdfReaderExperience />
      <Footer />
    </main>
  );
}
