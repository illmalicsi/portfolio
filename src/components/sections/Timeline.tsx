import { useState } from 'react'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { FiBriefcase, FiChevronDown } from 'react-icons/fi'
import { experience } from '../../data/portfolioData'
import { soundFx } from '../../utils/sound'
import Reveal from '../ui/Reveal'
import SectionHeader from '../ui/SectionHeader'

/** Disclosure rows: tap one to expand it, the way iOS lists reveal detail. */
export default function Timeline() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section id="experience" className="section">
      <div className="container-page">
        <SectionHeader
          title="Experience"
          subtitle={
            <>
              Where I&rsquo;ve been learning, leading and <span className="emph">building.</span>
            </>
          }
        />

        <ul className="ios-group ios-sep [--sep-inset:4.15rem]">
          {experience.map((item, i) => {
            const isOpen = open === i
            const current = item.period.includes('Present')
            return (
              <Reveal as="li" key={`${item.company}-${item.role}`} delay={0.04 * i}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => {
                    soundFx.playClick()
                    setOpen(isOpen ? null : i)
                  }}
                  className="ios-row ios-row-btn group gap-4"
                >
                  <span className="ios-tile">
                    <FiBriefcase />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold tracking-[-0.01em] sm:text-[1.06rem]">{item.role}</span>
                    <span className="block truncate text-[0.9rem] text-[var(--text-muted)]">{item.company}</span>
                  </span>
                  <span className="hidden shrink-0 items-center gap-1.5 text-[0.85rem] text-[var(--text-muted)] sm:flex">
                    {current && <span className="h-2 w-2 rounded-full bg-[var(--verdigris)]" aria-label="Current" />}
                    {item.period}
                  </span>
                  <FiChevronDown
                    size={18}
                    className={`ios-chevron transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <Motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                      className="overflow-hidden"
                    >
                      <div className="pr-5 pb-5 pl-[4.15rem]">
                        <p className="text-[0.85rem] text-[var(--text-muted)] sm:hidden">{item.period}</p>
                        <p className="mt-1 max-w-[62ch] text-[0.97rem] leading-relaxed text-[var(--text-muted)]">{item.description}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className="chip">{item.type}</span>
                          <span className="chip">{item.location}</span>
                        </div>
                      </div>
                    </Motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

