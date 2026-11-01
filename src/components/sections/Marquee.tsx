import { skillsList } from '../../data/portfolioData'

const items = skillsList.map((s) => s.name)

/** A slow-scrolling band of the stack, sitting between the hero and About. */
export default function Marquee() {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((name) => (
        <li key={name} className="flex items-center">
          <span className="px-5 text-base font-medium tracking-tight md:px-6 md:text-lg">{name}</span>
          <span className="text-sm text-[var(--accent)]" aria-hidden>
            ✳
          </span>
        </li>
      ))}
    </ul>
  )

  return (
    <div className="marquee-hover relative overflow-hidden border-y border-hairline py-4" aria-label="Technologies I work with">
      <div className="animate-marquee">
        {row(false)}
        {row(true)}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[var(--bg)] to-transparent md:w-32" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[var(--bg)] to-transparent md:w-32" />
    </div>
  )
}
