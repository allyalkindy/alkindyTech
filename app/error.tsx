"use client"

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="font-serif text-4xl text-foreground">Something broke on this page.</h1>
      <p className="mt-4 text-muted-foreground">Try again. If it keeps happening, reload the page.</p>
      <button onClick={reset} className="mt-8 rounded-full bg-moss px-7 py-4 font-semibold text-moss-foreground">
        Try again
      </button>
    </main>
  )
}
