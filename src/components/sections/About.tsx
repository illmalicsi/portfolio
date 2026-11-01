import portraitImg from '../../assets/me-portrait.png'
import { aboutData, personalInfo, skillCategories, skillsList } from '../../data/portfolioData'
import me1 from '../../assets/me1.jpeg'
import me2 from '../../assets/me2.jpeg'
import me3 from '../../assets/me3.jpeg'
import me4 from '../../assets/me4.jpeg'
import me5 from '../../assets/me5.jpeg'
import me6 from '../../assets/me6.jpeg'
import Reveal from '../ui/Reveal'
import SectionHeader from '../ui/SectionHeader'
import PhotoGallery from '../ui/PhotoGallery'

const campusPhotos = [
  { img: me1, caption: 'IT Week 2026 - Team Quiz Bee' },
  { img: me2, caption: 'IT Week 2023 - First-Year Orientation' },
  { img: me3, caption: 'IT Week 2023 - Friendships & Socializing' },
  { img: me4, caption: 'Automata Theory Reporting' },
  { img: me5, caption: 'In Depth Discussion' },
  { img: me6, caption: 'Photo Opportunity with a Tech Professional' },
]

const skillGroups = skillCategories
  .filter((c) => c.id !== 'all')
  .map((c) => ({ ...c, skills: skillsList.filter((s) => s.category === c.id) }))

export default function About() {
  return (
    <section id="about" className="section">
      <div className="container-page">
        <SectionHeader
          index="01"
          label="About"
          title={
            <>
              A developer who cares about the <span className="font-serif-italic text-[var(--accent)]">details</span>{' '}
              users never notice.
            </>
          }
        />

        <div className="grid gap-12 md:grid-cols-12 md:gap-10">
          <Reveal className="md:col-span-4">
            <figure className="md:sticky md:top-24">
              <div className="relative overflow-hidden rounded-2xl border border-hairline bg-[var(--bg-subtle)]">
                <img
                  src={portraitImg}
                  alt={`Portrait of ${personalInfo.name}`}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover object-top"
                />
                <span className="absolute left-3 top-3 rounded-full bg-[var(--bg)] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider">
                  Est. 2021
                </span>
              </div>
              <figcaption className="mt-3 flex items-center justify-between text-[13px]">
                <span>{personalInfo.name}</span>
                <span className="font-mono text-xs text-[var(--text-muted)]">7.07° N, 125.61° E</span>
              </figcaption>
            </figure>
          </Reveal>

          <div className="md:col-span-8 md:pl-6">
            <Reveal>
              <p className="text-base leading-relaxed md:text-[17px]">{aboutData.intro}</p>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="mt-6 max-w-[56ch] text-[15px] leading-relaxed text-[var(--text-muted)]">{aboutData.philosophy}</p>
            </Reveal>

            {/* Principles */}
            <ol className="mt-14 grid gap-px overflow-hidden border-y border-hairline sm:grid-cols-3">
              {aboutData.principles.map((p, i) => {
                const Icon = p.icon
                return (
                  <Reveal
                    as="li"
                    key={p.title}
                    delay={0.06 * i}
                    className="group relative py-6 sm:px-5 sm:first:pl-0 sm:[&:not(:first-child)]:border-l sm:[&:not(:first-child)]:border-[var(--hairline)] max-sm:[&:not(:first-child)]:border-t max-sm:[&:not(:first-child)]:border-[var(--hairline)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[var(--accent)]">0{i + 1}</span>
                      <Icon size={16} className="text-[var(--text-subtle)] transition-colors group-hover:text-[var(--accent)]" />
                    </div>
                    <h3 className="mt-8 text-[15px] font-medium tracking-tight">{p.title}</h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-muted)]">{p.desc}</p>
                  </Reveal>
                )
              })}
            </ol>

            {/* Stats */}
            <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
              {aboutData.stats.map((s, i) => (
                <Reveal key={s.label} delay={0.05 * i}>
                  <dd className="text-3xl font-medium tracking-tight md:text-4xl">{s.value}</dd>
                  <dt className="mt-3 border-t border-hairline pt-2 text-eyebrow">{s.label}</dt>
                  <dd className="mt-1.5 text-xs leading-snug text-[var(--text-muted)]">{s.sub}</dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </div>

        {/* Campus life */}
        <div className="mt-24">
          <Reveal className="mb-6 flex items-baseline justify-between gap-4">
            <h3 className="text-eyebrow text-[var(--text)]">Life at Ateneo</h3>
            <span className="font-mono text-[11px] text-[var(--text-subtle)]">Drag or swipe · click to enlarge</span>
          </Reveal>
          <PhotoGallery photos={campusPhotos} />
        </div>

        {/* Toolkit */}
        <div className="mt-24">
          <Reveal className="mb-6 flex items-baseline justify-between gap-4">
            <h3 className="text-eyebrow text-[var(--text)]">Toolkit</h3>
            <span className="font-mono text-[11px] text-[var(--text-subtle)]">Hover a tool for how I use it</span>
          </Reveal>
          <div className="border-t border-hairline">
            {skillGroups.map((g, i) => (
              <Reveal
                key={g.id}
                delay={0.04 * i}
                className="grid gap-4 border-b border-hairline py-6 md:grid-cols-12 md:items-center"
              >
                <span className="flex items-baseline gap-3 text-sm md:col-span-3">
                  <span className="font-mono text-xs text-[var(--text-subtle)]">{String(i + 1).padStart(2, '0')}</span>
                  {g.label}
                </span>
                <ul className="flex flex-wrap gap-2 md:col-span-9">
                  {g.skills.map((s) => {
                    const Icon = s.icon
                    return (
                      <li
                        key={s.name}
                        title={s.focus}
                        className="group inline-flex items-center gap-2 rounded-full border border-hairline px-3 py-1 text-[13px] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
                      >
                        <Icon size={14} className="text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent)]" />
                        {s.name}
                      </li>
                    )
                  })}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
