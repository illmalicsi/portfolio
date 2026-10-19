import { lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react'
import { FiArrowUpRight } from 'react-icons/fi'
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

  return (
    <section id="projects" className="section">
      <div className="container-page">
        <SectionHeader
          index="02"
          label="Selected work"
          title="Products, experiments and tools I've designed and shipped."
          aside={<span className="font-mono text-xs text-[var(--text-muted)]">{String(projects.length).padStart(2, '0')} projects</span>}
        />

        <ul ref={listRef} className="border-t border-hairline" onMouseLeave={() => setHovered(null)}>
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
                  className={`group grid w-full grid-cols-12 items-center gap-4 border-b border-hairline py-5 text-left transition-opacity duration-300 md:py-6 cursor-pointer ${
                    dimmed ? 'opacity-35' : 'opacity-100'
                  }`}
                >
                  {!canHover && (
                    <img
                      src={project.image}
                      alt=""
                      loading="lazy"
                      className="col-span-12 mb-2 aspect-[16/10] w-full rounded-xl border border-hairline object-cover"
                    />
                  )}
                  <span className="col-span-1 font-mono text-xs text-[var(--text-subtle)]">{String(i + 1).padStart(2, '0')}</span>
                  <span className="col-span-11 md:col-span-6">
                    <span className="block text-lg font-medium tracking-tight transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5 md:text-xl">
                      {project.shortTitle}
                    </span>
                    <span className="mt-1 block text-[13px] text-[var(--text-muted)] md:hidden">{project.badge}</span>
                  </span>
                  <span className="col-span-3 hidden text-[13px] text-[var(--text-muted)] md:block">{project.badge}</span>
                  <span className="col-span-11 col-start-2 flex items-center justify-between gap-4 md:col-span-2 md:col-start-auto md:justify-end">
                    <span className="truncate font-mono text-xs text-[var(--text-subtle)] md:hidden">
                      {project.stack.slice(0, 3).join(' · ')}
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline transition-all duration-300 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-white">
                      <FiArrowUpRight size={14} className="transition-transform duration-300 group-hover:rotate-45" />
                    </span>
                  </span>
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

      <ProjectDrawer project={selected} onClose={closeDrawer} />
    </section>
  )
}
