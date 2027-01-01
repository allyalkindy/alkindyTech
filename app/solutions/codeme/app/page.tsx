import type { Metadata, Viewport } from "next"
import { CodeMeApp } from "@/components/codeme/app"

export const metadata: Metadata = {
  title: { absolute: "codeMe" },
  description: "Mark each day you keep your goal and watch the squares fill in.",
  robots: { index: false, follow: true },
  manifest: "/codeme.webmanifest",
  icons: { icon: "/codeme-192.png", apple: "/codeme-apple.png" },
  appleWebApp: { capable: true, title: "codeMe", statusBarStyle: "black-translucent" },
}
export const viewport: Viewport = { themeColor: "#0A0B10", viewportFit: "cover", interactiveWidget: "resizes-content" }

// The same page for everyone: what belongs to a person is loaded by the app,
// so the page itself can be kept on the phone and opened without internet.
export default function CodeMePage() {
  return (
    <main id="main" className="cm relative z-10 min-h-[100dvh] bg-background">
      {/* Runs before the first paint: does this device already use codeMe? */}
      <script dangerouslySetInnerHTML={{ __html: 'try{if(localStorage.getItem("codeme:v1"))document.documentElement.dataset.codeme=""}catch(e){}' }} />
      <CodeMeApp />
    </main>
  )
}
