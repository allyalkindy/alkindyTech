import type { Metadata } from "next";
import { Navigation } from "@/components/sections/navigation";
import { Footer } from "@/components/sections/footer";
import { Hero } from "@/components/site/hero";
import { Clients } from "@/components/site/clients";
import { Work } from "@/components/site/work";
import { Services } from "@/components/site/services";
import { Products } from "@/components/site/products";
import { About } from "@/components/site/about";
import { Contact } from "@/components/site/contact";
import { LatestPosts } from "@/components/site/latest-posts";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main id="main" className="min-h-screen">
      <Navigation />
      <Hero />
      <Clients />
      <Work />
      <Services />
      <Products />
      <About />
      <LatestPosts />
      <Contact />
      <Footer />
    </main>
  );
}
