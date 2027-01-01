// The heading and the light sheet every admin page shares.
export function AdminPage({ title, note, children }: { title: React.ReactNode; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <div className="px-4 pb-10 pt-8 sm:px-8 sm:pb-14 lg:px-12 lg:pt-14">
        <h1 className="max-w-[14em] font-serif text-[2.75rem] leading-[1.03] tracking-[-0.02em] sm:text-6xl lg:text-[4.75rem]">{title}</h1>
        {note && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{note}</div>}
      </div>
      <div className="sheet paper flex-1 !rounded-b-none px-4 py-8 sm:px-8 sm:py-12 lg:!rounded-tr-none lg:px-12">{children}</div>
    </div>
  )
}

export const adminDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Dar_es_Salaam" })
export const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`
