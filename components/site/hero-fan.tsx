// Three pictures held like a hand of cards, beside a page title.
const places = [
  "left-0 top-[14%] -rotate-[9deg] hover:-translate-y-3",
  "right-0 top-[20%] rotate-[8deg] hover:-translate-y-3",
  "left-1/2 top-0 z-10 -translate-x-1/2 -rotate-[1.5deg] hover:-translate-y-3",
]

export function HeroFan({ children }: { children: [React.ReactNode, React.ReactNode, React.ReactNode] }) {
  return (
    <div aria-hidden className="relative mx-auto mt-4 aspect-[6/5] w-full max-w-[24rem] sm:max-w-[34rem] lg:mt-0 lg:max-w-none">
      {children.map((child, i) => (
        <div key={i} className="hero-deal absolute inset-0" style={{ animationDelay: `${0.15 + i * 0.12}s` }}>
          <div className={`absolute h-[72%] w-[47%] overflow-hidden rounded-3xl shadow-[0_30px_70px_-20px_rgba(0,0,0,0.85)] transition-transform duration-500 lg:rounded-[2rem] ${places[i]}`}>
            {child}
          </div>
        </div>
      ))}
    </div>
  )
}
