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
              className="group grid gap-3 border-b border-hairline py-6 md:grid-cols-12 md:gap-8 md:py-7"
            >
              <div className="md:col-span-3">
                <span className="font-mono text-xs text-[var(--text-muted)]">{item.period}</span>
              </div>
              <div className="md:col-span-5">
                <h3 className="text-base font-medium tracking-tight transition-colors group-hover:text-[var(--accent)]">
                  {item.role}
                </h3>
                <p className="mt-1 text-sm text-[var(--text-muted)]">{item.company}</p>
                <div className="mt-3 flex flex-wrap gap-2">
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
