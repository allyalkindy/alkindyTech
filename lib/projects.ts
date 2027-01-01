export interface Project {
  title: string
  category: string
  place?: string
  description: string
  /** A tall capture of the live page; it scrolls inside its panel. */
  image: { src: string; width: number; height: number }
  url: string
  tags: string[]
  /** Panel colour, taken from the project's own site. */
  colour: string
  ink: "light" | "dark"
  /** Projects with their own page at /work/[slug]. */
  study?: Study
}

export interface Study {
  slug: string
  /** Who it is for and what it does, in one sentence. */
  summary: string
  metaTitle: string
  metaDescription: string
  /** What a visitor can do there. Everything here can be checked on the live site. */
  jobs: [Job, Job, Job]
  /** Shown on a laptop beside the first job, and on a phone beside the second. */
  screens: { wide: string; phone: string; home: string; wideAlt: string; phoneAlt: string }
  /** The site's own colours, by the share of the page they take. */
  palette: { hex: string; name: string; share: number }[]
}

interface Job {
  title: string
  text: string
}

// Order matters: this is the order visitors see.
export const projects: Project[] = [
  {
    title: "TANFWA",
    colour: "#0E5138",
    ink: "light",
    category: "Association",
    place: "Tanzania",
    description:
      "The home of the Tanzania Academic and Non-Fiction Writers' Association: membership, programmes, the Pan-African Writers' Symposium and a knowledge hub.",
    image: { src: "/assets/work/tanfwa.webp", width: 1440, height: 3040 },
    url: "https://www.tanfwa.or.tz/",
    tags: ["Next.js", "Membership", "Knowledge hub"],
    study: {
      slug: "tanfwa",
      summary: "One place where Tanzania's writers can join their association, learn their rights and follow what it does.",
      metaTitle: "TANFWA: Website for Tanzania's Writers' Association",
      metaDescription: "How we built the TANFWA website: membership plans and sign-up, a searchable knowledge hub and a home for the Pan-African Writers' Symposium.",
      jobs: [
        { title: "Pick a plan and join", text: "Members, students and organisations each see their own price, side by side. The plan they pick is carried into the application form." },
        { title: "Find advice in seconds", text: "The Knowledge Hub gathers guides on copyright, contracts and research. Choose a topic or type a word, and the list gets shorter." },
        { title: "Follow the symposium", text: "The Pan-African Writers' Symposium has its own page, with a highlights film that jumps straight to the part you want." },
      ],
      screens: {
        wide: "/assets/work/tanfwa-a.webp",
        phone: "/assets/work/tanfwa-b.webp",
        home: "/assets/work/tanfwa-phone.webp",
        wideAlt: "TANFWA's three membership plans with yearly prices in shillings",
        phoneAlt: "The TANFWA Knowledge Hub on a phone, with topic filters and a search box",
      },
      palette: [
        { hex: "#F3F1E8", name: "Paper", share: 5 },
        { hex: "#0F321C", name: "Forest", share: 3 },
        { hex: "#DDA02F", name: "Gold", share: 1 },
      ],
    },
  },
  {
    title: "Evergreen Dignity Care",
    colour: "#EBD9AE",
    ink: "dark",
    category: "Senior care",
    place: "Washington, USA",
    description:
      "A warm, clear website for an adult family home in Port Orchard, helping families understand the care, see the home and arrange a visit.",
    image: { src: "/assets/work/evergreen.webp", width: 1440, height: 2600 },
    url: "https://www.evergreendignitycare.com/",
    tags: ["Next.js", "Sanity", "Tour enquiries"],
    study: {
      slug: "evergreen-dignity-care",
      summary: "Choosing care for a parent is hard. This site answers a family's questions calmly, then makes it easy to visit.",
      metaTitle: "Evergreen Dignity Care: Senior Care Website in Washington",
      metaDescription: "How we built the Evergreen Dignity Care website: tour requests, family guides and a calm design for an adult family home in Port Orchard, Washington.",
      jobs: [
        { title: "Ask for a visit", text: "Families choose a day and a time, and say how they want to be contacted. The page is clear that the visit is booked only once the home calls back." },
        { title: "Read before deciding", text: "Plain guides explain how adult family homes work in Washington, what to ask on a visit, and where to find independent help." },
        { title: "See how care works", text: "Four short steps, from getting to know the person to keeping the family close." },
      ],
      screens: {
        wide: "/assets/work/evergreen-a.webp",
        phone: "/assets/work/evergreen-b.webp",
        home: "/assets/work/evergreen-phone.webp",
        wideAlt: "Evergreen's tour request form beside the three steps of arranging a visit",
        phoneAlt: "Evergreen's family resources page on a phone",
      },
      palette: [
        { hex: "#F7F2E8", name: "Cream", share: 4 },
        { hex: "#0B2116", name: "Evergreen", share: 4 },
        { hex: "#D9A32E", name: "Lamp light", share: 1 },
      ],
    },
  },
  {
    title: "MIAMIA",
    colour: "#0A5F75",
    ink: "light",
    category: "Automotive commerce",
    description:
      "Online catalogue and ordering for motorcycle and vehicle spare parts, in English and Swahili.",
    image: { src: "/assets/work/miamia.webp", width: 1440, height: 1755 },
    url: "https://www.miamiaonline.com/",
    tags: ["Next.js", "Ordering", "Bilingual"],
    study: {
      slug: "miamia",
      summary: "Spare parts for motorcycles and vehicles, with ordering that works the way a parts counter does.",
      metaTitle: "MIAMIA: Spare Parts Ordering Website in Swahili and English",
      metaDescription: "How we built MIAMIA: stock checks, orders with several parts and order tracking for motorcycle and vehicle spares, in English and Swahili.",
      jobs: [
        { title: "Check before ordering", text: "Search by product name, part number or bike model to see whether a part is in stock." },
        { title: "Track an order", text: "One order can hold several parts. After that, the order number is all it takes to see where it is." },
        { title: "Switch language", text: "The menu has a switch between English and Swahili, and another between dark and light." },
      ],
      screens: {
        wide: "/assets/work/miamia-a.webp",
        phone: "/assets/work/miamia-b.webp",
        home: "/assets/work/miamia-phone.webp",
        wideAlt: "MIAMIA's order page with a search box for checking stock",
        phoneAlt: "Tracking an order by its number on the MIAMIA phone site",
      },
      palette: [
        { hex: "#0A0A0B", name: "Engine black", share: 6 },
        { hex: "#155660", name: "Deep teal", share: 2 },
        { hex: "#08D7F0", name: "Signal blue", share: 1 },
      ],
    },
  },
  {
    title: "Zadaawa",
    colour: "#581C87",
    ink: "light",
    category: "Travel",
    place: "Tanzania",
    description:
      "The home of a Hajj and Umrah travel agency: journeys with clear prices, lessons before the trip and an application form, in Swahili.",
    image: { src: "/assets/work/zadaawa-new.webp", width: 1440, height: 3140 },
    url: "https://zadaawa.com",
    tags: ["Next.js", "Node.js", "MongoDB"],
    study: {
      slug: "zadaawa",
      summary: "Pilgrims can see exactly what a Hajj or Umrah journey includes, then apply from their phone, in Swahili.",
      metaTitle: "Zadaawa: Hajj and Umrah Travel Website in Swahili",
      metaDescription: "How we built the Zadaawa website: clear Hajj and Umrah packages, a step-by-step tawaf guide and an online application form in Swahili.",
      jobs: [
        { title: "Learn the tawaf first", text: "A moving guide shows the seven rounds of the Kaaba and the four places to know on the way. Pilgrims can press any round to see it before they travel." },
        { title: "Apply from a phone", text: "The Hajj and Umrah form is set out as short, numbered questions. A photo of the passport can be added, or left out." },
        { title: "Know what is included", text: "Each journey lists its price, its length and everything that comes with it, from hotels near the two mosques to lessons before the trip." },
      ],
      screens: {
        wide: "/assets/work/zadaawa-new-a.webp",
        phone: "/assets/work/zadaawa-new-b.webp",
        home: "/assets/work/zadaawa-new-phone.webp",
        wideAlt: "Zadaawa's tawaf guide in Swahili, with four of the seven rounds drawn around the Kaaba",
        phoneAlt: "Zadaawa's Hajj application form on a phone, in Swahili",
      },
      palette: [
        { hex: "#FFFFFF", name: "White", share: 4 },
        { hex: "#052E16", name: "Night green", share: 4 },
        { hex: "#581C87", name: "Umrah purple", share: 1 },
      ],
    },
  },
  {
    title: "Binary Flow",
    colour: "#FF8562",
    ink: "dark",
    category: "Software agency",
    description:
      "A marketing site for a development studio, with services, process, projects and reviews.",
    image: { src: "/assets/work/binary-flow.webp", width: 1440, height: 693 },
    url: "https://binary-flow-tech.vercel.app",
    tags: ["Next.js", "Tailwind CSS", "Light and dark"],
  },
]

export type StudyProject = Project & { study: Study }
export const studies = projects.filter((p): p is StudyProject => Boolean(p.study))
export const studyPath = (p: Project) => (p.study ? `/work/${p.study.slug}` : null)
