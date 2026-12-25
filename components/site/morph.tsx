import * as React from "react"

type Props = { name?: string; share?: string; default?: string; children: React.ReactNode }

// Ships with Next's own copy of React; the installed types don't know it yet.
const ViewTransition = (React as unknown as { ViewTransition?: React.ComponentType<Props> })["ViewTransition"]

/** Something that exists on two pages travels from one to the other instead of being cut. */
export function Morph({ name, children }: { name: string; children: React.ReactNode }) {
  if (!ViewTransition) return <>{children}</>
  return (
    <ViewTransition name={name} share="morph" default="none">
      {children}
    </ViewTransition>
  )
}
