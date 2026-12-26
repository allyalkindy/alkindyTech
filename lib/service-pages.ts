import { services } from "./services-data"

// The words on each service's own page (/services/<slug>). What a service
// includes comes from services-data, so the two never disagree.
export interface ServicePage {
  id: string
  slug: string
  /** Under 48 characters: " | kindyTech" is added after it. */
  metaTitle: string
  metaDescription: string
  title: string
  accent: string
  intro: string
  sections: { title: string; text: string }[]
  faqs: { q: string; a: string }[]
}

export const servicePages: ServicePage[] = [
  {
    id: "websites",
    slug: "website-design",
    metaTitle: "Website Design in Dar es Salaam, Tanzania",
    metaDescription: "Website design and development in Dar es Salaam for businesses, associations and organisations. Made for your brand, fast on phones and ready for Google.",
    title: "Website design in Tanzania, made for",
    accent: "your brand.",
    intro: "We design and build websites for businesses and organisations in Dar es Salaam, across Tanzania and abroad. No templates: the look, the words and the structure are made around the people you want to reach.",
    sections: [
      { title: "Built for phones first", text: "Many of your visitors will arrive on a phone, often on mobile data. We design the small screen with the same care as the large one, keep images light, and check every page at phone, tablet and computer sizes." },
      { title: "Ready to be found on Google", text: "Every page gets its own title, description and address, a clear heading and a place in your sitemap. That gives Google what it needs to understand your site. Nobody can honestly promise you first place, but a site can be built so it has a fair chance." },
      { title: "Easy to keep up to date", text: "If you publish news, events or photos, we can connect a simple editor so your team changes the content without touching code. Evergreen Dignity Care's site works this way." },
      { title: "Contact in one tap", text: "A visitor should never have to search for your number. We place WhatsApp, phone, email and forms where people are ready to use them." },
    ],
    faqs: [
      { q: "How much does a website cost in Tanzania?", a: "It depends on how many pages you need, whether you want an editor, and extras such as bookings, payments or a second language. Tell us what the site has to do and we will talk through the scope and the price before any work starts." },
      { q: "Can my website be in both Swahili and English?", a: "Yes. The online shop we built for MIAMIA is in both languages." },
      { q: "Can you redesign a website I already have?", a: "Yes. We look at what already works and keep it. Where page addresses change, the old ones should lead to the new ones, so you do not lose visitors who come from Google." },
      { q: "Do you help after the site goes live?", a: "Yes. Putting it live is the start. We stay to help keep it running." },
    ],
  },
  {
    id: "web-apps",
    slug: "web-application-development",
    metaTitle: "Web Application Development in Tanzania",
    metaDescription: "Web application development in Tanzania: booking, membership, stock and online ordering systems with user accounts, payments and a clear admin dashboard.",
    title: "Web applications shaped around",
    accent: "how you work.",
    intro: "When a website needs to do a job, such as taking orders, managing members or tracking stock, it becomes a web application. We build them for organisations in Tanzania and abroad, and they open in any browser.",
    sections: [
      { title: "When you need more than a website", text: "A website tells people about you. A web application lets them do something: book, order, pay, sign in or see their records. If your team copies details from messages into a notebook or a spreadsheet, this is usually the next step." },
      { title: "The right access for each person", text: "A manager, a member of staff and a customer should not see the same screens. We set up accounts and roles, so each person sees what they need and private information stays private." },
      { title: "A dashboard your team will use", text: "We design the admin side with the same care as the public side. Orders, members and reports are easy to find, with plain labels and no training manual." },
      { title: "Nothing to install", text: "A web application runs in the browser on phones, tablets and computers. When we improve it, everyone has the new version straight away." },
    ],
    faqs: [
      { q: "What is the difference between a website and a web application?", a: "A website is mainly for reading. A web application is for doing: signing in, ordering, booking or managing records. Many projects need some of both." },
      { q: "Can customers pay online, including with mobile money?", a: "Payments can be part of the plan, through a payment provider that supports the methods your customers use. Each provider has its own requirements for businesses, so we check those with you at the start." },
      { q: "Can we start small and add more later?", a: "Yes, and we usually suggest it. Start with the part that saves you the most time, use it, then decide what comes next." },
      { q: "Do I need a mobile app as well?", a: "Often not at first. A good web application already works on phones. An app makes sense when you need notifications, offline use or a place in the app stores." },
    ],
  },
  {
    id: "mobile-apps",
    slug: "mobile-app-development",
    metaTitle: "Mobile App Development in Tanzania",
    metaDescription: "Mobile app development in Tanzania for iPhone and Android. One app for both, made for slow connections, with notifications and app store publishing.",
    title: "Mobile apps people open",
    accent: "every day.",
    intro: "We design and build apps for iPhone and Android, from Dar es Salaam, for customers and for teams who work away from a desk.",
    sections: [
      { title: "You pay for the work once", text: "We build one app that runs on both, so nothing is made twice. New features reach both groups of people together." },
      { title: "Made for real connections", text: "Networks slow down and drop. We keep screens light, save what people have already loaded and show clearly when something is still sending, so nobody loses their work." },
      { title: "Notifications worth opening", text: "A reminder about a booking is useful. A message every morning is not. We help you choose the few moments when a notification really helps." },
      { title: "Into the app stores", text: "Apple and Google both review apps before they appear. We prepare the listing, the screenshots and the privacy details, and handle the submission for you." },
    ],
    faqs: [
      { q: "How much does it cost to build a mobile app?", a: "It depends on the number of screens, whether people sign in, and what the app has to connect to. Describe what it should do and we will talk through the scope and the price before any work starts." },
      { q: "Do I need a mobile app or a website?", a: "If people will use it once in a while, a website is usually enough. If they will use it every week, need notifications or work without a connection, an app is worth it. We will tell you if we think you do not need one." },
      { q: "Do I need my own app store accounts?", a: "Yes. The app should be published under your organisation's name, so you need an account with Apple and one with Google. Both charge a fee for this. We show you how to open them." },
      { q: "Can the app connect to my website or system?", a: "Yes, when your system allows connections or can be extended to allow them. We check this at the start, because it affects the plan." },
    ],
  },
  {
    id: "software",
    slug: "custom-software-development",
    metaTitle: "Custom Software Development in Tanzania",
    metaDescription: "Custom software development in Dar es Salaam, Tanzania. Internal systems, customer portals, dashboards and connections built around how you already work.",
    title: "Custom software that fits",
    accent: "your process.",
    intro: "Ready-made software asks you to change how you work. We build it the other way round: internal systems, customer portals and dashboards made around the way your organisation already runs.",
    sections: [
      { title: "When spreadsheets stop working", text: "Several copies of one file, numbers that do not match, one person who knows how it all works. These are signs that a spreadsheet has become a system. We turn it into a real one, with one place for the truth." },
      { title: "We learn the work first", text: "Before designing anything, we ask the people who do the job to walk us through it. The odd cases matter most, because those are the ones ready-made software gets wrong." },
      { title: "Connected to what you have", text: "You may already have tools that do their part well. Where they allow it, we connect them, so information is typed once and appears everywhere it is needed." },
      { title: "You see it as it grows", text: "We check in regularly while we build. You try the working parts early, so changes happen while they are still easy to make." },
    ],
    faqs: [
      { q: "Should I buy ready-made software or build my own?", a: "If a ready-made tool does what you need, buy it. Building makes sense when you pay for several tools and still work around them, or when your process is what makes you different." },
      { q: "Can you move our data from spreadsheets?", a: "Yes. We plan the move with you, clean up duplicates and gaps, and check the results together before anyone relies on the new system." },
      { q: "Who will be able to see our data?", a: "Only the people you choose. Each person has an account with a role, and the role decides what they can open and change." },
      { q: "What do you need from us to start?", a: "A short description of the problem, who deals with it, and how you handle it today. Screenshots or a copy of the current form help. We reply within a day." },
    ],
  },
  {
    id: "ai",
    slug: "ai-solutions",
    metaTitle: "AI Solutions for Businesses in Tanzania",
    metaDescription: "Practical AI solutions for businesses in Tanzania: assistants that answer from your own documents, summaries, and tools that read and sort paperwork.",
    title: "AI solutions that do",
    accent: "useful work.",
    intro: "We build AI into the work you already do: answering questions from your documents, summarising long content, and reading and sorting forms. It saves time, and people stay in charge.",
    sections: [
      { title: "Answers from your own documents", text: "Policies, price lists, manuals and past reports hold answers that are slow to find. We build assistants that look there first and show where the answer came from, so your team can check it." },
      { title: "Long content made short", text: "Meetings, lectures and reports can become clear notes. Our own free tool, YouTube Study Notes, does this for lectures. You can try it on this site." },
      { title: "Less typing from paper and PDFs", text: "AI can read forms and documents, pick out the details you need and put them in the right place. A person confirms anything that matters." },
      { title: "Honest about the limits", text: "AI makes mistakes. We design for that: sources you can check, a person approving important steps, and no AI at all where a simple rule does the job better." },
    ],
    faqs: [
      { q: "How can a small business use AI?", a: "Start with one task that repeats every day and takes too long, such as answering the same customer questions or typing details from forms. One small task done well teaches you more than a large plan." },
      { q: "Will AI replace my staff?", a: "That is not what we build. We take away repetitive reading and typing, and leave the decisions to people." },
      { q: "Does AI work in Swahili?", a: "Current AI models can read and write Swahili, though quality varies with the task. We test with your own examples before you decide." },
      { q: "Is our information safe?", a: "Most AI systems send text to an outside provider to be processed. We tell you which provider, what is sent and what is kept, so you can decide what should never leave your organisation." },
    ],
  },
  {
    id: "automation",
    slug: "business-automation",
    metaTitle: "Business Automation Services in Tanzania",
    metaDescription: "Business automation services in Tanzania. Connect the tools you already use, send reminders and reports automatically, and stop copying data by hand.",
    title: "Business automation for work that",
    accent: "repeats.",
    intro: "Copying details between systems, sending the same reminder, building the same report every Monday: software can do all of it. We connect the tools you already use, so your team spends its time on people.",
    sections: [
      { title: "Find the task worth automating", text: "Good candidates happen often, follow the same steps and cause trouble when someone forgets. We go through your week with you and start with the one that costs you the most time." },
      { title: "Keep the tools you know", text: "Automation usually works behind the scenes. Your team keeps its email, its spreadsheets and its forms, and the copying between them disappears." },
      { title: "Messages at the right moment", text: "A booking confirmation, a payment reminder or a note to your team when a new request arrives can go out by itself, in your words." },
      { title: "You know when something fails", text: "A silent failure is worse than doing it by hand. We set up a warning, so a person hears about it when a step does not go through." },
    ],
    faqs: [
      { q: "What can a business automate?", a: "Common examples are replies to enquiries, booking reminders, regular reports, moving form answers into a spreadsheet or system, and preparing documents such as quotes." },
      { q: "Can you automate WhatsApp messages?", a: "Yes, through the official WhatsApp Business Platform. WhatsApp has rules about who you can message and charges for some messages, so we go through those with you first." },
      { q: "Do we need to replace our current systems?", a: "Usually not. If a tool allows connections, we can often work with it. If it does not, we tell you and suggest options." },
      { q: "What is the difference between automation and AI?", a: "Automation follows fixed steps: when this happens, do that. AI handles things that are not fixed, such as understanding a message. Many tasks only need automation, which is simpler and more predictable." },
    ],
  },
]

export const servicePath = (id: string) => `/services/${servicePages.find((p) => p.id === id)!.slug}`

export function getServicePage(slug: string) {
  const page = servicePages.find((p) => p.slug === slug)
  const service = page && services.find((s) => s.id === page.id)
  return page && service ? { page, service } : null
}
