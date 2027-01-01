import { Red_Hat_Display, Red_Hat_Text } from "next/font/google"

// codeMe's own type: a pair drawn together, one for numbers and titles and one
// that stays clear at the small sizes of a phone.
const display = Red_Hat_Display({ subsets: ["latin"], variable: "--cm-display", display: "swap" })
const text = Red_Hat_Text({ subsets: ["latin"], variable: "--cm-text", display: "swap" })

export default function CodeMeLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${display.variable} ${text.variable}`}>{children}</div>
}
