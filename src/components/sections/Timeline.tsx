import { experience } from '../../data/portfolioData'
import Reveal from '../ui/Reveal'
import SectionHeader from '../ui/SectionHeader'

export default function Timeline() {
  return (
    <section id="experience" className="section">
      <div className="container-page">
        <SectionHeader index="03" label="Experience" title="Where I've been learning, leading and building." />

        <ol className="border-t border-hairline">
          {experience.map((item, i) => (
            <Reveal
              as="li"
              key={`${item.company}-${item.role}`}
              delay={0.04 * i}
              className="group relative grid gap-3 border-b border-hairline py-7 md:grid-cols-12 md:gap-8 md:py-8"
            >
              {/* Accent rule that draws in on hover */}
              <span className="pointer-events-none absolute -top-px left-0 h-px w-full origin-left scale-x-0 bg-[var(--accent)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
              <div className="flex items-center gap-3 md:col-span-3 md:items-start">
                <span className="font-mono text-xs text-[var(--text-muted)]">{item.period}</span>
                {item.period.includes('Present') && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] md:mt-1.5" aria-label="Current" />
                )}
              </div>
              <div className="md:col-span-5">
                <h3 className="text-base font-medium tracking-tight">{item.role}</h3>
                <p className="mt-1 text-sm text-[var(--text-muted)]">{item.company}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="chip">{item.type}</span>
                  <span className="chip">{item.location}</span>
                </div>
              </div>
              <p className="text-[13px] leading-relaxed text-[var(--text-muted)] md:col-span-4 md:pt-1">{item.description}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
