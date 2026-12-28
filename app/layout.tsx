import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { GoogleAnalytics } from "@next/third-parties/google";
import { SiteBackdrop } from "@/components/site/backdrop";
import { SiteMotion } from "@/components/site/motion";
import { JsonLd } from "@/components/site/json-ld";
import { FOUNDER_ID, ORG_ID, SITE_URL } from "@/lib/seo";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const SITE_TITLE = "Website Design & Software Company in Tanzania | kindyTech";
const SITE_DESCRIPTION =
  "kindyTech designs and builds websites, web and mobile apps, custom software, AI solutions and automation for clients in Tanzania and worldwide. Based in Dar es Salaam.";

export const metadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: "%s | kindyTech",
  },
  description: SITE_DESCRIPTION,
  authors: [{ name: "Ally M. Said", url: SITE_URL }],
  creator: "Ally M. Said",
  publisher: "kindyTech",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(SITE_URL),
  icons: {
    // Google shows this beside search results, so these addresses should never change.
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: "kindyTech",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const profiles = ["https://github.com/allyalkindy", "https://www.linkedin.com/in/ally-mohammed-96a31a319"];

// One graph describing the company, its founder and the site.
const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": ORG_ID,
      name: "kindyTech",
      url: SITE_URL,
      alternateName: ["Kindy Tech", "kindytech.tech"],
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png`, width: 512, height: 512 },
      image: `${SITE_URL}/logo.png`,
      description: SITE_DESCRIPTION,
      email: "allymohammedsaid126@gmail.com",
      telephone: "+255655206601",
      founder: { "@id": FOUNDER_ID },
      areaServed: [{ "@type": "Country", name: "Tanzania" }, "Worldwide"],
      address: { "@type": "PostalAddress", addressLocality: "Dar es Salaam", addressCountry: "TZ" },
      knowsAbout: ["Website design", "Web application development", "Mobile app development", "Custom software development", "Artificial intelligence solutions", "Business automation"],
    },
    {
      "@type": "Person",
      "@id": FOUNDER_ID,
      name: "Ally M. Said",
      url: `${SITE_URL}/about`,
      jobTitle: "Founder",
      image: `${SITE_URL}/assets/founder.webp`,
      worksFor: { "@id": ORG_ID },
      sameAs: profiles,
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "kindyTech", alternateName: ["Kindy Tech", "kindytech.tech"], url: SITE_URL, publisher: { "@id": ORG_ID } },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      // Named, so moving between pages animates the whole page (see globals.css).
      style={{ viewTransitionName: "page" }}
      className={`dark ${inter.variable} ${fraunces.variable}`}
    >
      <body className="font-sans">
        <JsonLd data={siteJsonLd} />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteBackdrop />
        <SiteMotion />
        {children}
        <GoogleAnalytics gaId="G-PZE529NJB8" />

        <Toaster position="top-right" theme="dark" toastOptions={{ classNames: { toast: "site-toast" } }} />
      </body>
    </html>
  );
}
