// The newsletter's own pages: a lime sheet of paper with the letter beside it.
export function LetterSheet({ children, art }: { children: React.ReactNode; art: "arrived" | "returned" }) {
  return (
    <section className="px-3 pb-12 pt-24 sm:px-6 sm:pb-20 sm:pt-32">
      <div className="lime sheet mx-auto grid max-w-[84rem] items-center gap-8 overflow-hidden px-6 py-10 sm:px-14 sm:py-16 lg:min-h-[34rem] lg:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0">{children}</div>
        <svg viewBox="0 0 400 340" aria-hidden className="mx-auto w-full max-w-[17rem] sm:max-w-md">
          {art === "arrived" ? (
            <>
              <path d="M30 150 200 30l170 120v120H30z" fill="#23264A" />
              <g transform="rotate(-3 200 150)">
                <rect x="66" y="44" width="268" height="230" rx="16" fill="#fff" />
                <text x="90" y="88" fontSize="25" fontStyle="italic" fill="#3D50E0" style={{ fontFamily: "var(--font-fraunces), serif" }}>kindy<tspan fontStyle="normal" fontWeight="700" fill="#0A0B10" style={{ fontFamily: "var(--font-inter), sans-serif" }}>Tech</tspan></text>
                <path d="M90 116h220M90 138h160" stroke="#0A0B10" strokeWidth="9" strokeLinecap="round" opacity=".18" />
                <circle cx="284" cy="82" r="25" fill="#6B7BFF" />
                <path d="M273 82l8 8 15-17" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </g>
              <path d="M30 150 182 248q18 12 36 0L370 150v148a16 16 0 0 1-16 16H46a16 16 0 0 1-16-16z" fill="#2F3468" />
              <path d="M38 308 160 234M362 308 240 234" stroke="#6B7BFF" strokeWidth="4" strokeLinecap="round" />
            </>
          ) : (
            <g transform="rotate(-5 200 170)">
              <rect x="34" y="34" width="332" height="210" rx="18" fill="#23264A" />
              <path d="M44 48 182 148q18 12 36 0L356 48" stroke="#6B7BFF" strokeWidth="5" strokeLinecap="round" fill="none" />
              <path d="M118 296h176M118 296l26-24M118 296l26 24" stroke="#0A0B10" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
          )}
        </svg>
      </div>
    </section>
  )
}

export const letterTitle = "font-serif text-[clamp(2.1rem,11.5vw,3.2rem)] leading-[1] tracking-[-0.02em] sm:text-7xl lg:text-[5.5rem]"
export const letterText = "mt-5 max-w-lg text-lg leading-relaxed sm:text-xl"
export const letterButton = "magnet mt-8 inline-flex min-h-14 items-center gap-2 rounded-full bg-foreground px-8 text-lg font-semibold text-white disabled:opacity-70"
