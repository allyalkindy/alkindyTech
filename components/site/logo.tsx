import Link from "next/link"

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex min-h-11 items-center text-[1.9rem] leading-none ${className}`}>
      <span className="font-serif italic">kindy</span>
      <span className="font-sans font-bold tracking-tight">Tech</span>
    </Link>
  )
}
