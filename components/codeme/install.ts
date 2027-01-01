import { useEffect, useState } from "react"

interface InstallEvent extends Event {
  prompt(): Promise<unknown>
}

/** Whether the app can go on the home screen, and how on this phone. */
export function useInstall() {
  const [event, setEvent] = useState<InstallEvent | null>(null)
  const [installed, setInstalled] = useState(true)
  const [apple, setApple] = useState(false)

  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true)
    setApple(/iPhone|iPad/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1))
    const offer = (e: Event) => {
      e.preventDefault()
      setEvent(e as InstallEvent)
    }
    const added = () => setInstalled(true)
    window.addEventListener("beforeinstallprompt", offer)
    window.addEventListener("appinstalled", added)
    navigator.serviceWorker?.register("/codeme-sw.js", { scope: "/solutions/codeme/app" }).catch(() => {}) // The app still works online.
    return () => {
      window.removeEventListener("beforeinstallprompt", offer)
      window.removeEventListener("appinstalled", added)
    }
  }, [])

  return {
    installed,
    install: event && (() => void event.prompt().then(() => setEvent(null))),
    how: apple ? "Open this page in Safari, tap Share, then “Add to Home Screen”." : "Open your browser’s menu, then tap “Install app” or “Add to Home screen”.",
  }
}
