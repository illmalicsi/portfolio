import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion as Motion, useDragControls, type PanInfo } from 'framer-motion'
import { FiArrowUpRight, FiGithub, FiX } from 'react-icons/fi'
import { prefersReducedMotion } from '../../config/motion'
import type { projects } from '../../data/portfolioData'

export type Project = (typeof projects)[number]

interface ProjectDrawerProps {
  project: Project | null
  onClose: () => void
}

const SHEET_SPRING = { type: 'spring', stiffness: 320, damping: 34, mass: 0.9 } as const

/** An iOS sheet that slides up from the bottom. Drag the grabber down to dismiss it. */
export default function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  const drag = useDragControls()
  const reduced = prefersReducedMotion()

  useEffect(() => {
    if (!project) return
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis
    lenis?.stop()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      lenis?.start()
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [project, onClose])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 140 || info.velocity.y > 700) onClose()
  }

  return createPortal(
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={project.title}>
          <Motion.div
            className="absolute inset-0 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
          />
          <Motion.aside
            data-lenis-prevent
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={reduced ? { duration: 0 } : SHEET_SPRING}
            drag="y"
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={onDragEnd}
            className="relative flex max-h-[92svh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[1.75rem] bg-[var(--bg)] shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.5)]"
          >
            <div className="cursor-grab touch-none select-none pt-2.5 pb-2 active:cursor-grabbing" onPointerDown={(e) => drag.start(e)}>
              <div className="mx-auto h-[5px] w-9 rounded-full bg-[var(--fill-strong)]" />
              <div className="grid grid-cols-[1fr_auto_1fr] items-center px-4 pt-1">
                <button
                  type="button"
                  aria-label="Close"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={onClose}
                  className="liquid liquid-strong grid h-10 w-10 cursor-pointer place-items-center justify-self-start rounded-full text-[var(--text)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-110"
                >
                  <FiX size={19} />
                </button>
                <span className="truncate text-[0.95rem] font-semibold">{project.shortTitle}</span>
                <span />
              </div>
            </div>

            <div className="overflow-y-auto overscroll-contain px-5 pt-3 pb-12 sm:px-8">
              {/* App Store-style header */}
              <div className="flex items-start gap-4 sm:gap-5">
                <img src={project.image} alt="" className="app-icon h-24 w-24 shrink-0 object-cover sm:h-28 sm:w-28" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-[1.45rem] font-bold leading-tight tracking-[-0.025em] sm:text-[1.75rem]">{project.title}</h3>
                  <p className="mt-0.5 text-[0.95rem] text-[var(--text-muted)]">{project.badge}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {project.demo && (
                      <a href={project.demo} target="_blank" rel="noreferrer" className="btn btn-primary group h-9 px-4 text-[0.9rem]">
                        {'demoLabel' in project ? project.demoLabel : 'Open'}
                        <FiArrowUpRight className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </a>
                    )}
                    <a href={project.github} target="_blank" rel="noreferrer" className="btn btn-ghost h-9 px-4 text-[0.9rem]">
                      <FiGithub /> Source
                    </a>
                  </div>
                </div>
              </div>

              <img src={project.image} alt={`${project.title} screenshot`} className="mt-6 w-full rounded-2xl object-cover" />

              <p className="mt-6 leading-relaxed">{project.description}</p>

              <p className="ios-header mt-8">Impact</p>
              <div className="ios-group p-4 sm:p-5">
                <p className="leading-relaxed">{project.impact}</p>
              </div>

              <p className="ios-header mt-8">Architecture</p>
              <dl className="ios-group ios-sep [--sep-inset:1rem] sm:[--sep-inset:1.25rem]">
                {Object.entries(project.architecture).map(([key, value]) => (
                  <div key={key} className="px-4 py-3 sm:px-5">
                    <dt className="text-[0.8rem] font-medium capitalize text-[var(--text-muted)]">{key}</dt>
                    <dd className="mt-0.5 text-[0.95rem] leading-relaxed">{value}</dd>
                  </div>
                ))}
              </dl>

              <p className="ios-header mt-8">Built with</p>
              <ul className="flex flex-wrap gap-2 px-1">
                {project.stack.map((s) => (
                  <li key={s} className="chip">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </Motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}
