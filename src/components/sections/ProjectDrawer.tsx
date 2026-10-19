import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { FiArrowUpRight, FiGithub, FiX } from 'react-icons/fi'
import { PRIMARY_EASE_CURVE } from '../../config/motion'
import type { projects } from '../../data/portfolioData'

export type Project = (typeof projects)[number]

interface ProjectDrawerProps {
  project: Project | null
  onClose: () => void
}

export default function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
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

  return createPortal(
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={project.title}>
          <Motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <Motion.aside
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.6, ease: PRIMARY_EASE_CURVE }}
            className="relative flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-hairline bg-[var(--bg)]"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-hairline bg-[color-mix(in_srgb,var(--bg)_85%,transparent)] px-6 py-4 backdrop-blur-xl">
              <span className="text-eyebrow">{project.badge}</span>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-[var(--text-muted)] transition-colors hover:border-[var(--text)] hover:text-[var(--text)] cursor-pointer"
                aria-label="Close project details"
              >
                <FiX size={16} />
              </button>
            </div>

            <div className="p-6 sm:p-10">
              <h3 className="text-xl font-medium tracking-tight sm:text-2xl">{project.title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">{project.description}</p>

              <div className="mt-8 flex flex-wrap gap-3">
                {project.demo && (
                  <a href={project.demo} target="_blank" rel="noreferrer" className="btn btn-primary group">
                    {'demoLabel' in project ? project.demoLabel : 'Live site'}
                    <FiArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                )}
                <a href={project.github} target="_blank" rel="noreferrer" className="btn btn-ghost">
                  <FiGithub /> Source
                </a>
              </div>

              <img
                src={project.image}
                alt={`${project.title} screenshot`}
                className="mt-10 w-full rounded-xl border border-hairline object-cover"
              />

              <div className="mt-10 rounded-xl border border-hairline bg-[var(--accent-soft)] p-5">
                <span className="text-eyebrow text-[var(--accent)]">Impact</span>
                <p className="mt-2 text-sm leading-relaxed">{project.impact}</p>
              </div>

              <h4 className="text-eyebrow mt-10 mb-4">Architecture</h4>
              <dl className="divide-y divide-[var(--hairline)] border-y border-hairline">
                {Object.entries(project.architecture).map(([key, value]) => (
                  <div key={key} className="grid gap-1 py-4 sm:grid-cols-4 sm:gap-6">
                    <dt className="font-mono text-xs capitalize text-[var(--text-muted)]">{key}</dt>
                    <dd className="text-[13px] leading-relaxed sm:col-span-3">{value}</dd>
                  </div>
                ))}
              </dl>

              <h4 className="text-eyebrow mt-10 mb-4">Stack</h4>
              <ul className="flex flex-wrap gap-2">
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
