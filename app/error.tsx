"use client"

import { useEffect } from "react"
import { ErrorPanel } from "@/components/site/error-panel"

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error("PAGE_ERROR:", error), [error])
  return (
    <main id="main" className="flex min-h-[100svh] items-center px-4 py-24 sm:px-6">
      <div className="mx-auto w-full max-w-[72rem]">
        <ErrorPanel
          page
          onRetry={reset}
          problem={{
            kind: "broken",
            title: "This page broke",
            detail: "Something on this page stopped working. It's our fault, not yours, and the rest of the site is fine.",
            tips: ["Try again first. That often fixes it.", "If it doesn't, reload the page."],
            retry: true,
            code: error.digest ? `PAGE-${error.digest}` : "PAGE-ERROR",
          }}
        >
          {/* A plain link on purpose: a full load clears whatever broke. */}
          <a href="/" className="inline-flex min-h-12 items-center rounded-full border-2 border-[#0A0B10] px-6 font-semibold">
            Go to the home page
          </a>
        </ErrorPanel>
      </div>
    </main>
  )
}
