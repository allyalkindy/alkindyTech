import Image from "next/image"

export function PhoneFrame({ src, alt, sizes, className = "" }: { src: string; alt: string; sizes: string; className?: string }) {
  return (
    <span className={`relative block aspect-[390/844] overflow-hidden rounded-[13%/6%] border-[0.45rem] border-[#0A0B10] bg-[#0A0B10] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] sm:border-[0.6rem] ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} className="rounded-[9%/4.4%] object-cover object-top" />
    </span>
  )
}
