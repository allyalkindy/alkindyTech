export interface Project {
  title: string
  category: string
  place?: string
  description: string
  image: string
  url: string
  tags: string[]
}

// Order matters: this is the order visitors see.
export const projects: Project[] = [
  {
    title: "TANFWA",
    category: "Association",
    place: "Tanzania",
    description:
      "The home of the Tanzania Academic and Non-Fiction Writers' Association: membership, programmes, the Pan-African Writers' Symposium and a knowledge hub.",
    image: "/assets/tanfwa-live-demo.jpg",
    url: "https://www.tanfwa.or.tz/",
    tags: ["Next.js", "Membership", "Knowledge hub"],
  },
  {
    title: "Evergreen Dignity Care",
    category: "Senior care",
    place: "Washington, USA",
    description:
      "A warm, clear website for an adult family home in Port Orchard, helping families understand the care, see the home and arrange a visit.",
    image: "/assets/evergreen-live-demo.jpg",
    url: "https://www.evergreendignitycare.com/",
    tags: ["Next.js", "Sanity", "Tour enquiries"],
  },
  {
    title: "MIAMIA",
    category: "Automotive commerce",
    description:
      "Online catalogue and ordering for motorcycle and vehicle spare parts, in English and Swahili.",
    image: "/assets/miamia-live-demo.jpg",
    url: "https://www.miamiaonline.com/",
    tags: ["Next.js", "Ordering", "Bilingual"],
  },
  {
    title: "Zadaawa",
    category: "Travel",
    description: "A Hajj travel agency platform for booking and travel management.",
    image: "/assets/zadawa-live-demo.png",
    url: "https://zadaawa.com",
    tags: ["Next.js", "Node.js", "MongoDB"],
  },
  {
    title: "Binary Flow",
    category: "Software agency",
    description:
      "A marketing site for a development studio, with services, process, projects and reviews.",
    image: "/assets/binary-Flow-Tech-live-demo.png",
    url: "https://binary-flow-tech.vercel.app",
    tags: ["Next.js", "Tailwind CSS", "Light and dark"],
  },
]
