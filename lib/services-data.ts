import type { ContactService } from "./contact"
import { Globe, LayoutDashboard, Smartphone, Code2, Sparkles, Workflow, type LucideIcon } from "lucide-react"

// What the right-hand side of each service shows on /services: real client
// projects where we have them, our own AI tool, or clearly labelled examples.
export type ServiceShowcase =
  | { type: "projects"; titles: string[] }
  | { type: "tool"; slug: string }
  | { type: "flow"; steps: string[] }
  | { type: "ideas"; items: string[] }

export interface Service {
  id: string
  /** The matching choice in the contact form. */
  contact: ContactService
  icon: LucideIcon
  title: string
  short: string
  lead: string
  points: string[]
  showcase: ServiceShowcase
}

export const services: Service[] = [
  {
    id: "websites",
    contact: "website",
    icon: Globe,
    title: "Websites",
    short: "Fast, distinctive sites that explain what you do and turn visitors into enquiries.",
    lead: "A site that explains what you do and turns visitors into enquiries.",
    points: ["A design made for your brand", "Set up to be found by search engines", "Fast on every phone and screen", "Clear ways for visitors to reach you"],
    showcase: { type: "projects", titles: ["Evergreen Dignity Care", "TANFWA"] },
  },
  {
    id: "web-apps",
    contact: "web-app",
    icon: LayoutDashboard,
    title: "Web applications",
    short: "Booking, membership, stock and ordering systems shaped around how you work.",
    lead: "Booking, membership, stock and ordering systems shaped around how you work.",
    points: ["Accounts and roles for your team", "Orders, bookings and payments", "An admin dashboard you can actually use", "Room to grow as you do"],
    showcase: { type: "projects", titles: ["MIAMIA", "Zadaawa"] },
  },
  {
    id: "mobile-apps",
    contact: "mobile-app",
    icon: Smartphone,
    title: "Mobile apps",
    short: "Apps for iPhone and Android that your customers and team use every day.",
    lead: "Apps for iPhone and Android that your customers and your team use every day.",
    points: ["One app for iPhone and Android", "Notifications that bring people back", "Works smoothly on slow connections", "Published to the app stores for you"],
    showcase: {
      type: "ideas",
      items: ["A booking or ordering app for your customers", "A tool your field team uses on their phones", "A members' app with notifications", "A companion app for your website"],
    },
  },
  {
    id: "software",
    contact: "software",
    icon: Code2,
    title: "Custom software",
    short: "Software built around your process, from internal tools to customer portals.",
    lead: "Software built around the way your organisation actually works.",
    points: ["Replace spreadsheets with a real system", "Customer portals with accounts and reports", "Connections between the systems you already use", "Dashboards and APIs for your data"],
    showcase: {
      type: "ideas",
      items: ["An internal system for stock, staff or cases", "A customer portal with accounts and reports", "A dashboard that pulls your numbers together", "An API that lets your systems talk to each other"],
    },
  },
  {
    id: "ai",
    contact: "ai",
    icon: Sparkles,
    title: "AI solutions",
    short: "Practical AI built into your work, to save time without replacing people.",
    lead: "Practical AI built into your work, to save time without replacing the people who do it.",
    points: ["Assistants that answer from your own documents", "Summaries and notes from long content", "Reading and sorting documents and forms", "AI added to the tools you already use"],
    showcase: { type: "tool", slug: "study-notes" },
  },
  {
    id: "automation",
    contact: "automation",
    icon: Workflow,
    title: "Automation services",
    short: "Hand repetitive work to software, so your team spends its time on people.",
    lead: "Hand repetitive work to software, so your team spends its time on people.",
    points: ["Connect the tools you already use", "Messages and reminders sent for you", "Reports that build themselves", "Documents and data handled automatically"],
    showcase: {
      type: "flow",
      steps: ["A customer sends a form", "It is saved to your records", "Your team is notified", "A reply goes out"],
    },
  },
]
