import Link from "next/link"
import { ArrowRight } from "lucide-react"

export function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <div className="mt-10 sm:mt-14">
      <Link
        href={href}
        className="inline-flex min-h-12 items-center gap-2 rounded-full border border-foreground/30 px-7 py-3.5 font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background"
      >
        {children} <ArrowRight aria-hidden className="h-4 w-4" />
      </Link>
    </div>
  )
}
