"use client"

// Only used when the root layout itself fails, so nothing here may rely on it.
import "./globals.css"
import { ErrorPanel } from "@/components/site/error-panel"

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en" className="dark">
      <body>
        <title>Something broke | kindyTech</title>
        <main className="mx-auto flex min-h-screen max-w-[72rem] items-center px-4 py-16">
          <ErrorPanel
            page
            onRetry={reset}
            problem={{
              kind: "broken",
              title: "The site didn't load",
              detail: "Something stopped the whole page from opening. It's our fault, not yours.",
              tips: ["Try again, or come back in a few minutes."],
              retry: true,
              code: "SITE-ERROR",
            }}
          />
        </main>
      </body>
    </html>
  )
}
