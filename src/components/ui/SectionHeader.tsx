import type { ReactNode } from 'react'
import Reveal from './Reveal'

interface SectionHeaderProps {
  index: string
  label: string
  title: ReactNode
  aside?: ReactNode
}

export default function SectionHeader({ index, label, title, aside }: SectionHeaderProps) {
  return (
    <div className="mb-10 md:mb-14">
      <Reveal className="flex items-center justify-between gap-4 border-t border-[var(--text)] pt-3.5">
        <span className="text-eyebrow flex items-center gap-3 text-[var(--text)]">
          <span className="text-[var(--accent)]">({index})</span>
          {label}
        </span>
        {aside}
      </Reveal>
      <Reveal delay={0.08}>
        <h2 className="text-section mt-6 max-w-[26ch]">{title}</h2>
      </Reveal>
    </div>
  )
}
