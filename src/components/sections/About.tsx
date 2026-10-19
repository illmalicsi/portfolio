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
  { img: me1, caption: 'Peer Collaboration & Study Sessions · Ateneo de Davao' },
  { img: me2, caption: 'School of Computing Assembly & University Gatherings' },
  { img: me3, caption: 'Technical Brainstorming & Whiteboard Sessions' },
  { img: me4, caption: 'CS Student Community & Student Life' },
  { img: me5, caption: 'Academic Events & Computing Seminars' },
  { img: me6, caption: 'Project Celebrations with University Friends' },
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

        <div className="grid gap-12 md:grid-cols-12 md:gap-16">
          <Reveal className="md:col-span-5">
            <figure className="relative overflow-hidden rounded-2xl border border-hairline bg-[radial-gradient(120%_90%_at_50%_0%,var(--accent-soft),transparent_70%)]">
              <img
                src={portraitImg}
                alt={`Portrait of ${personalInfo.name}`}
                loading="lazy"
                className="relative z-10 mx-auto aspect-square w-full max-w-sm object-cover object-top"
              />
              <figcaption className="flex items-center justify-between border-t border-hairline px-4 py-3 text-[13px]">
                <span>{personalInfo.name}</span>
                <span className="font-mono text-xs text-[var(--text-muted)]">{personalInfo.location.split(',')[0]}, PH</span>
              </figcaption>
            </figure>
          </Reveal>

          <div className="md:col-span-7">
            <Reveal>
              <p className="text-base leading-relaxed md:text-[17px]">{aboutData.intro}</p>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="mt-5 max-w-[60ch] text-sm leading-relaxed text-[var(--text-muted)]">{aboutData.philosophy}</p>
            </Reveal>

            <ul className="mt-12 divide-y divide-[var(--hairline)] border-y border-hairline">
              {aboutData.principles.map((p, i) => {
                const Icon = p.icon
                return (
                  <Reveal as="li" key={p.title} delay={0.05 * i} className="flex gap-5 py-5">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hairline text-[var(--accent)]">
                      <Icon size={16} />
                    </span>
                    <div>
                      <h3 className="text-sm font-medium tracking-tight">{p.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--text-muted)]">{p.desc}</p>
                    </div>
                  </Reveal>
                )
              })}
            </ul>
          </div>
        </div>

        {/* Campus life */}
        <div className="mt-16">
          <Reveal className="mb-6 flex items-baseline justify-between gap-4">
            <h3 className="text-eyebrow">Life at Ateneo</h3>
            <span className="font-mono text-[11px] text-[var(--text-subtle)]">Drag or swipe · click to enlarge</span>
          </Reveal>
          <PhotoGallery photos={campusPhotos} />
        </div>

        {/* Stats */}
        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-hairline bg-[var(--hairline)] md:grid-cols-4">
          {aboutData.stats.map((s, i) => (
            <Reveal key={s.label} delay={0.05 * i} className="bg-[var(--bg)] p-5 md:p-6">
              <dt className="text-eyebrow">{s.label}</dt>
              <dd className="mt-3 text-2xl font-medium tracking-tight md:text-3xl">{s.value}</dd>
              <dd className="mt-1.5 text-xs leading-snug text-[var(--text-muted)]">{s.sub}</dd>
            </Reveal>
          ))}
        </dl>

        {/* Toolkit */}
        <div className="mt-16">
          <Reveal>
            <h3 className="text-eyebrow mb-6">Toolkit</h3>
          </Reveal>
          <div className="border-t border-hairline">
            {skillGroups.map((g, i) => (
              <Reveal
                key={g.id}
                delay={0.04 * i}
                className="grid gap-4 border-b border-hairline py-6 md:grid-cols-12 md:items-center"
              >
                <span className="text-sm text-[var(--text-muted)] md:col-span-3">{g.label}</span>
                <ul className="flex flex-wrap gap-2 md:col-span-9">
                  {g.skills.map((s) => {
                    const Icon = s.icon
                    return (
                      <li
                        key={s.name}
                        title={s.focus}
                        className="group inline-flex items-center gap-2 rounded-full border border-hairline px-3 py-1 text-[13px] transition-colors hover:border-[var(--text)]"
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
