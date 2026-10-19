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
      <Reveal className="flex items-center justify-between gap-4 border-b border-hairline pb-4">
        <span className="text-eyebrow">
          <span className="text-[var(--accent)]">{index}</span>
          <span className="mx-2 opacity-40">/</span>
          {label}
        </span>
        {aside}
      </Reveal>
      <Reveal delay={0.08}>
        <h2 className="text-heading mt-6 max-w-2xl">{title}</h2>
      </Reveal>
    </div>
  )
}
