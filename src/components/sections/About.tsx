import { FiCloud } from 'react-icons/fi'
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
          title="About"
          subtitle={
            <>
              A developer who cares about the <span className="emph">details</span> users never notice.
            </>
          }
        />

        <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
          <Reveal className="lg:col-span-5">
            <figure className="ios-group lg:sticky lg:top-24">
              <img src={portraitImg} alt={`Portrait of ${personalInfo.name}`} loading="lazy" className="aspect-[4/5] w-full object-cover object-top" />
              <figcaption className="flex items-center gap-3 px-5 py-4">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{personalInfo.name}</span>
                  <span className="block text-[0.875rem] text-[var(--text-muted)]">{personalInfo.location}</span>
                </span>
                <span className="chip">7.07&deg; N, 125.61&deg; E</span>
              </figcaption>
            </figure>
          </Reveal>

          <div className="flex flex-col gap-6 lg:col-span-7">
            <Reveal>
              <div className="ios-group p-5 sm:p-6">
                <p className="text-[1.08rem] leading-relaxed">{aboutData.intro}</p>
                <p className="mt-4 leading-relaxed text-[var(--text-muted)]">{aboutData.philosophy}</p>
              </div>
            </Reveal>

            <Reveal delay={0.05}>
              <ul className="ios-group ios-sep [--sep-inset:4.15rem]">
                <li className="ios-row">
                  <span className="ios-tile">
                    <FiCloud />
                  </span>
                  <span className="flex-1 font-medium">Heading toward</span>
                  <span className="font-semibold text-[var(--accent)]">Cloud Architect</span>
                </li>
                {aboutData.principles.map((p) => {
                  const Icon = p.icon
                  return (
                    <li key={p.title} className="ios-row items-start">
                      <span className="ios-tile mt-0.5">
                        <Icon />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{p.title}</span>
                        <span className="mt-0.5 block text-[0.9rem] leading-relaxed text-[var(--text-muted)]">{p.desc}</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="ios-header">By the numbers</p>
              <dl className="ios-group ios-sep">
                {aboutData.stats.map((s) => (
                  <div key={s.label} className="ios-row">
                    <dt className="min-w-0 flex-1">
                      <span className="block">{s.label}</span>
                      <span className="block text-[0.82rem] text-[var(--text-muted)]">{s.sub}</span>
                    </dt>
                    <dd className="shrink-0 text-lg font-semibold tabular-nums">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>

        {/* Campus life */}
        <div className="mt-16 md:mt-20">
          <Reveal className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="text-[1.5rem] font-bold tracking-[-0.025em]">Life at Ateneo</h3>
            <span className="text-[0.85rem] text-[var(--text-muted)]">Drag or swipe. Click to enlarge.</span>
          </Reveal>
          <PhotoGallery photos={campusPhotos} />
        </div>

        {/* Toolkit */}
        <div className="mt-16 md:mt-20">
          <Reveal className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="text-[1.5rem] font-bold tracking-[-0.025em]">Toolkit</h3>
            <span className="text-[0.85rem] text-[var(--text-muted)]">Hover a tool for how I use it.</span>
          </Reveal>
          <div className="grid gap-6 md:grid-cols-2">
            {skillGroups.map((g, i) => (
              <Reveal key={g.id} delay={0.04 * i}>
                <p className="ios-header">{g.label}</p>
                <ul className="ios-group flex flex-wrap gap-2 p-4">
                  {g.skills.map((s) => {
                    const Icon = s.icon
                    return (
                      <li key={s.name} title={s.focus} className="chip">
                        <Icon size={13} aria-hidden />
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

