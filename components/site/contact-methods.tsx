import Image from "next/image"
import { Phone } from "lucide-react"

const tile =
  "flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_20px_-8px_rgba(0,0,0,0.7)] transition-transform group-hover:-rotate-6 group-hover:scale-110"

// The same three ways to reach us everywhere they appear on the site.
export const contactMethods = [
  {
    label: "WhatsApp",
    value: "+255 655 206 601",
    href: "https://wa.me/255655206601",
    icon: (
      <span className={`${tile} bg-[#25D366]`}>
        <Image src="/assets/apps/whatsapp.svg" alt="" width={28} height={28} unoptimized />
      </span>
    ),
  },
  {
    label: "Email",
    value: (
      <>
        allymohammedsaid126
        <wbr />
        @gmail.com
      </>
    ),
    href: "mailto:allymohammedsaid126@gmail.com",
    icon: (
      <span className={`${tile} bg-white`}>
        <Image src="/assets/apps/gmail.png" alt="" width={30} height={30} unoptimized />
      </span>
    ),
  },
  {
    label: "Call",
    value: "+255 655 206 601",
    href: "tel:+255655206601",
    icon: (
      <span className={`${tile} bg-gradient-to-b from-[#5EF777] to-[#0BBC29]`}>
        <Phone className="h-6 w-6 fill-white text-white" />
      </span>
    ),
  },
]
