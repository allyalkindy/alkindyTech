import Image from "next/image"

// Fixed artwork behind every page, so no area is ever a flat blank.
export function SiteBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden">
      <Image src="/assets/art/ribbon.jpg" alt="" fill sizes="100vw" className="object-cover object-bottom opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/70 to-background/30" />
      <div className="absolute -top-40 -left-40 h-[36rem] w-[36rem] glow-primary" />
      <div className="absolute top-1/3 -right-48 h-[34rem] w-[34rem] glow-moss" />
    </div>
  )
}
