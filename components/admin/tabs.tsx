"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Grid3X3, Home, Mail } from "lucide-react"

// Add a line here when a new solution gets its own admin page.
const tabs = [
  { name: "Overview", href: "/admin", icon: Home },
  { name: "Newsletter", href: "/admin/newsletter", icon: Mail },
  { name: "codeMe", href: "/admin/codeme", icon: Grid3X3 },
]

export function AdminTabs() {
  const path = usePathname()
  return (
    <nav aria-label="Admin" className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:overflow-visible lg:px-0">
      <ul className="flex gap-1.5 lg:flex-col">
        {tabs.map(({ name, href, icon: Icon }) => (
          <li key={href} className="shrink-0">
            <Link href={href} aria-current={path === href ? "page" : undefined} className={`flex min-h-12 items-center gap-3 rounded-full px-4 font-semibold transition-colors lg:px-5 lg:text-lg ${path === href ? "bg-moss text-moss-foreground" : "hover:bg-white/10"}`}>
              <Icon aria-hidden className="hidden h-5 w-5 sm:block" /> {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
