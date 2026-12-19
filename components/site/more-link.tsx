import Link from "next/link"
import { ArrowRight } from "lucide-react"

export function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <div className="mt-12 flex justify-center">
      <Link
        href={href}
        data-magnetic
        className="glass spot inline-flex items-center gap-2 rounded-full px-7 py-4 font-semibold text-foreground"
      >
        {children} <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  )
}
