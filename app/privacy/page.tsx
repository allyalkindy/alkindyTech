import type { Metadata } from "next"
import { Navigation } from "@/components/sections/navigation"
import { Footer } from "@/components/sections/footer"
import { PageHero } from "@/components/site/page-hero"
import { breadcrumbs, withSocial } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"

export const metadata: Metadata = withSocial({
  title: "Privacy Policy",
  description: "What personal data kindyTech collects through the contact form, newsletter, codeMe accounts and analytics, why, and how to ask us to delete it.",
  alternates: { canonical: "/privacy" },
})

const sections = [
  {
    title: "What we collect",
    body: [
      "Contact form: your name, email, optional phone number and your message. We keep it so we can reply and run your project, and we email a copy to you.",
      "Newsletter: your email address, and whether you confirmed or unsubscribed. We only email you after you click the confirmation link.",
      "codeMe: your name, username and email address, your password in a scrambled form we cannot read, the goals you name and the days you mark. Our team's admin page shows your name, username, email, when you joined and how many days you marked, but not the names of your goals.",
      "Analytics: we use Google Analytics to see which pages are visited and how people reach the site. It uses cookies and collects usage data such as pages viewed, device type and approximate location.",
      "Tools: if you use one of our free tools, what you submit (for example a video link) is processed to give you the result, and may be passed to the service providers that make it work.",
    ],
  },
  {
    title: "Who handles it for us",
    body: ["Our hosting, database, email delivery and analytics providers process this data on our behalf. We do not sell your data and we do not share it for advertising."],
  },
  {
    title: "How long we keep it",
    body: ["We keep contact messages and newsletter addresses until you ask us to delete them, or until you unsubscribe from the newsletter (we then keep only a record that you opted out, so we do not email you again).", "We keep a codeMe account until you delete it. Deleting it in the app removes your goals and marked days at once."],
  },
  {
    title: "Your choices",
    body: [
      "Every newsletter email has an unsubscribe link.",
      "To see, correct or delete the data we hold about you, email us and we will do it.",
      "You can delete your codeMe account yourself: open codeMe, go to Account, then Delete account.",
      "You can block or delete cookies in your browser settings.",
    ],
  },
]

export default function PrivacyPage() {
  return (
    <main id="main" className="min-h-screen">
      <JsonLd data={breadcrumbs(["Privacy Policy", "/privacy"])} />
      <Navigation />
      <PageHero title="Your data," accent="plainly.">
        What we collect on this site, why, and how to ask us to remove it.
      </PageHero>
      <div className="sheet paper py-10 sm:py-20">
      <div className="container mx-auto max-w-5xl px-4 sm:px-6">
        {sections.map((s) => (
          <section key={s.title} aria-labelledby={s.title.replace(/\W+/g, "-")} className="grid gap-4 border-b border-foreground/15 py-9 last:border-b-0 md:grid-cols-[1fr_1.7fr] md:gap-12">
            <h2 id={s.title.replace(/\W+/g, "-")} className="font-serif text-2xl text-foreground sm:text-3xl">
              {s.title}
            </h2>
            <div className="space-y-3 text-lg leading-relaxed text-muted-foreground">
              {s.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}
        <p className="border-t border-foreground/15 pt-8 text-lg text-muted-foreground">
          Questions? Email <a className="text-primary underline underline-offset-4" href="mailto:allymohammedsaid126@gmail.com">allymohammedsaid126@gmail.com</a> or use the <a className="text-primary underline underline-offset-4" href="/contact">contact page</a>.
        </p>
      </div>
      </div>
      <Footer />
    </main>
  )
}
