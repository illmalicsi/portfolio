import type { ReactNode } from 'react'
import Reveal from './Reveal'

interface SectionHeaderProps {
  title: ReactNode
  subtitle?: ReactNode
  aside?: ReactNode
}

/** An iOS large title with an optional subtitle and a note aligned to the right. */
export default function SectionHeader({ title, subtitle, aside }: SectionHeaderProps) {
  return (
    <div className="mb-7 flex flex-col gap-3 md:mb-9 md:flex-row md:items-end md:justify-between md:gap-10">
      <div>
        <Reveal>
          <h2 className="text-section">{title}</h2>
        </Reveal>
        {subtitle && (
          <Reveal delay={0.08}>
            <p className="mt-2 max-w-[48ch] text-lg leading-snug text-[var(--text-muted)] md:text-xl">{subtitle}</p>
          </Reveal>
        )}
      </div>
      {aside && (
        <Reveal delay={0.14} className="shrink-0 text-[0.95rem] text-[var(--text-muted)]">
          {aside}
        </Reveal>
      )}
    </div>
  )
}
