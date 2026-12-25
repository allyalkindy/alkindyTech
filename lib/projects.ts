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
  },
  {
    title: "Zadaawa",
    colour: "#6B3FA3",
    ink: "light",
    category: "Travel",
    description: "A Hajj travel agency platform for booking and travel management.",
    image: { src: "/assets/work/zadaawa.webp", width: 1440, height: 3150 },
    url: "https://zadaawa.com",
    tags: ["Next.js", "Node.js", "MongoDB"],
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
