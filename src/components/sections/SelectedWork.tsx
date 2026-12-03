import { lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react'
import { FiChevronRight } from 'react-icons/fi'
import { projects } from '../../data/portfolioData'
import { useInView } from '../../hooks/useInView'
import { soundFx } from '../../utils/sound'
import Reveal from '../ui/Reveal'
import SectionHeader from '../ui/SectionHeader'
import WebGLBoundary from '../three/WebGLBoundary'
import ProjectDrawer, { type Project } from './ProjectDrawer'

const ProjectPreview = lazy(() => import('../three/ProjectPreview'))

const canHover = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

export default function SelectedWork() {
  const listRef = useRef<HTMLUListElement>(null)
  const listInView = useInView(listRef, '0px')
  const [hovered, setHovered] = useState<number | null>(null)
  const [selected, setSelected] = useState<Project | null>(null)
  const images = useMemo(() => projects.map((p) => p.image), [])
  const closeDrawer = useCallback(() => setSelected(null), [])
  const selectedIndex = selected ? projects.findIndex((p) => p.id === selected.id) : -1

  return (
    <section id="projects" className="section">
      <div className="container-page">
        <SectionHeader
          title="Work"
          subtitle={
            <>
              Products, experiments and tools I&rsquo;ve <span className="emph">built.</span>
            </>
          }
          aside={
            <span>
              {projects.length} projects{canHover ? '. Hover one for a preview.' : '. Tap one to open it.'}
            </span>
          }
        />

        <ul
          ref={listRef}
          className="ios-group ios-sep [--sep-inset:5.15rem] sm:[--sep-inset:6rem]"
          onMouseLeave={() => setHovered(null)}
        >
          {projects.map((project, i) => {
            const dimmed = hovered !== null && hovered !== i
            return (
              <Reveal as="li" key={project.id} delay={0.04 * i}>
                <button
                  type="button"
                  onMouseEnter={() => {
                    setHovered(i)
                    soundFx.playHover()
                  }}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered(null)}
                  onClick={() => {
                    soundFx.playClick()
                    setHovered(null)
                    setSelected(project)
                  }}
                  className={`ios-row ios-row-btn group gap-4 py-3.5 transition-opacity duration-300 sm:gap-5 sm:px-5 sm:py-4 ${
                    dimmed ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  <img
                    src={project.image}
                    alt=""
                    loading="lazy"
                    className="app-icon h-12 w-12 shrink-0 object-cover transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-105 sm:h-14 sm:w-14"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[1.05rem] font-semibold tracking-[-0.015em] transition-colors duration-300 group-hover:text-[var(--accent)] sm:text-[1.2rem]">
                      {project.shortTitle}
                    </span>
                    <span className="block truncate text-[0.9rem] text-[var(--text-muted)]">{project.badge}</span>
                  </span>
                  <span className="hidden shrink-0 text-[0.85rem] text-[var(--text-subtle)] md:block">{project.stack.slice(0, 2).join(' · ')}</span>
                  <FiChevronRight size={20} className="ios-chevron transition-transform duration-300 group-hover:translate-x-0.5" />
                </button>
              </Reveal>
            )
          })}
        </ul>
      </div>

      {canHover && listInView && (
        <WebGLBoundary>
          <Suspense fallback={null}>
            <ProjectPreview images={images} activeIndex={hovered} />
          </Suspense>
        </WebGLBoundary>
      )}

      <ProjectDrawer
        project={selected}
        onClose={closeDrawer}
        onNavigate={setSelected}
        prev={selectedIndex >= 0 ? projects[(selectedIndex - 1 + projects.length) % projects.length] : undefined}
        next={selectedIndex >= 0 ? projects[(selectedIndex + 1) % projects.length] : undefined}
        index={selectedIndex}
        total={projects.length}
      />
    </section>
  )
}
