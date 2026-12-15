"use client"

import { useCallback } from "react"
import { usePathname, useRouter } from "next/navigation"

const HEADER_OFFSET = 88

// Client-side navigation for nav/footer links. Same-page "/#section" links
// smooth-scroll; everything else uses the Next router (no full reload).
export function useSiteNavigate() {
  const router = useRouter()
  const pathname = usePathname()

  return useCallback(
    (href: string) => {
      if (href.startsWith("/#") && pathname === "/") {
        const el = document.querySelector(href.slice(1))
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET
          window.scrollTo({ top, behavior: "smooth" })
        }
        return
      }
      router.push(href)
    },
    [router, pathname],
  )
}
