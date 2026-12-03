import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion as Motion, useDragControls, type PanInfo } from 'framer-motion'
import { FiArrowUpRight, FiChevronLeft, FiChevronRight, FiGithub, FiX } from 'react-icons/fi'
import { PRIMARY_EASE_CURVE, prefersReducedMotion } from '../../config/motion'
import type { projects } from '../../data/portfolioData'

export type Project = (typeof projects)[number]

interface ProjectDrawerProps {
  project: Project | null
  onClose: () => void
  onNavigate?: (project: Project) => void
  prev?: Project
  next?: Project
  index?: number
  total?: number
}

const SPRING = { type: 'spring', stiffness: 300, damping: 34, mass: 0.9 } as const
const WIDE_QUERY = '(min-width: 768px)'

function useIsWide() {
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(WIDE_QUERY).matches)
  useEffect(() => {
    const mq = window.matchMedia(WIDE_QUERY)
    const onChange = () => setWide(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return wide
}

/**
 * Project detail. On wide screens it is a floating side panel (an iPadOS-style
 * inspector) that leaves the list visible; on phones it is a bottom sheet that
 * can be dragged down. Glass controls float over the screenshot, and the
 * arrows (or the ← → keys) move between projects without closing.
 */
export default function ProjectDrawer({ project, onClose, onNavigate, prev, next, index = 0, total = 0 }: ProjectDrawerProps) {
  const drag = useDragControls()
  const reduced = prefersReducedMotion()
  const wide = useIsWide()
  const scrollRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const open = project !== null

  // Lock the page behind the panel while it is open
  useEffect(() => {
    if (!open) return
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis
    lenis?.stop()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus({ preventScroll: true })
    return () => {
      lenis?.start()
      document.body.style.overflow = prevOverflow
    }
  }, [open])

  useEffect(() => {
    if (!project) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' && next) onNavigate?.(next)
      else if (e.key === 'ArrowLeft' && prev) onNavigate?.(prev)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [project, prev, next, onNavigate, onClose])

  // Start each project at the top
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [project?.id])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 140 || info.velocity.y > 700) onClose()
  }

  const hidden = wide ? { x: '106%' } : { y: '100%' }
  const shown = wide ? { x: 0 } : { y: 0 }
  const sheetDrag = wide
    ? {}
    : {
        drag: 'y' as const,
        dragControls: drag,
        dragListener: false,
        dragConstraints: { top: 0, bottom: 0 },
        dragElastic: { top: 0, bottom: 0.7 },
        onDragEnd,
      }

  return createPortal(
    <AnimatePresence>
      {project && (
        <div
          className={`fixed inset-0 z-50 flex ${wide ? 'justify-end p-3' : 'items-end'}`}
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
        >
          <Motion.div
            className="absolute inset-0 bg-black/25 dark:bg-black/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
          />

          <Motion.aside
            data-lenis-prevent
            initial={hidden}
            animate={shown}
            exit={hidden}
            transition={reduced ? { duration: 0 } : SPRING}
            {...sheetDrag}
            className={`relative flex w-full flex-col overflow-hidden bg-[var(--surface)] shadow-[0_30px_80px_-24px_rgba(0,0,0,0.5)] ${
              wide ? 'h-full max-w-[37rem] rounded-[1.75rem]' : 'max-h-[92svh] rounded-t-[1.75rem]'
            }`}
          >
            {/* Grabber (phones only) */}
            {!wide && (
              <div
                className="absolute inset-x-0 top-0 z-20 mx-auto flex h-6 w-32 cursor-grab touch-none justify-center pt-2 active:cursor-grabbing"
                onPointerDown={(e) => drag.start(e)}
              >
                <span className="h-[5px] w-9 rounded-full bg-white/80 shadow-[0_1px_3px_rgba(0,0,0,0.3)]" />
              </div>
            )}

            {/* Scroll-edge fade: keeps text from running under the glass controls */}
            <div
              aria-hidden
              className={`pointer-events-none absolute inset-x-0 top-0 z-[5] h-24 bg-[linear-gradient(to_bottom,var(--surface)_50%,transparent)] transition-opacity duration-300 ${
                scrolled ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {/* Floating glass controls */}
            <div className={`pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-3 ${wide ? 'pt-3' : 'pt-6'}`}>
              <button
                ref={closeRef}
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="liquid liquid-strong pointer-events-auto grid h-10 w-10 cursor-pointer place-items-center rounded-full text-[var(--text)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-110"
              >
                <FiX size={19} />
              </button>

              {total > 1 && prev && next && (
                <div className="liquid liquid-strong pointer-events-auto flex items-center rounded-full p-1 text-[var(--text)]">
                  <button
                    type="button"
                    aria-label={`Previous project: ${prev.shortTitle}`}
                    onClick={() => onNavigate?.(prev)}
                    className="grid h-8 w-8 cursor-pointer place-items-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <FiChevronLeft size={18} />
                  </button>
                  <span className="min-w-[3.25rem] text-center text-[0.8rem] font-semibold tabular-nums" aria-live="polite">
                    {index + 1} / {total}
                  </span>
                  <button
                    type="button"
                    aria-label={`Next project: ${next.shortTitle}`}
                    onClick={() => onNavigate?.(next)}
                    className="grid h-8 w-8 cursor-pointer place-items-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <FiChevronRight size={18} />
                  </button>
                </div>
              )}
            </div>

            <div
              ref={scrollRef}
              onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 180)}
              className="flex-1 overflow-y-auto overscroll-contain"
            >
              <Motion.div
                key={project.id}
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: PRIMARY_EASE_CURVE }}
              >
                {/* Screenshot banner */}
                <div className="relative overflow-hidden">
                  <Motion.img
                    key={project.image}
                    src={project.image}
                    alt={`${project.title} screenshot`}
                    initial={reduced ? false : { scale: 1.06 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.9, ease: PRIMARY_EASE_CURVE }}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div aria-hidden className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/25 to-transparent" />
                  <div aria-hidden className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[var(--surface)] to-transparent" />
                </div>

                <div className="px-6 pb-10 sm:px-8">
                  <p className="text-[0.85rem] font-semibold text-[var(--accent)]">{project.badge}</p>
                  <h3 className="mt-1 text-[clamp(1.6rem,3vw,2.1rem)] font-bold leading-tight tracking-[-0.03em]">{project.title}</h3>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.demo && (
                      <a href={project.demo} target="_blank" rel="noreferrer" className="btn btn-primary group h-10 px-5">
                        {'demoLabel' in project ? project.demoLabel : 'Open project'}
                        <FiArrowUpRight className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </a>
                    )}
                    <a href={project.github} target="_blank" rel="noreferrer" className="btn btn-ghost h-10 px-5">
                      <FiGithub /> Source
                    </a>
                  </div>

                  <p className="mt-6 leading-relaxed text-[var(--text-muted)]">{project.description}</p>

                  <div className="mt-7 rounded-2xl bg-[var(--accent-soft)] p-4 sm:p-5">
                    <p className="text-[0.8rem] font-semibold text-[var(--accent)]">Impact</p>
                    <p className="mt-1 leading-relaxed">{project.impact}</p>
                  </div>

                  <p className="ios-header mt-8 px-1">Architecture</p>
                  <dl className="ios-sep overflow-hidden rounded-2xl bg-[var(--surface-2)] [--sep-inset:1rem]">
                    {Object.entries(project.architecture).map(([key, value]) => (
                      <div key={key} className="px-4 py-3">
                        <dt className="text-[0.8rem] font-medium capitalize text-[var(--text-muted)]">{key}</dt>
                        <dd className="mt-0.5 text-[0.95rem] leading-relaxed">{value}</dd>
                      </div>
                    ))}
                  </dl>

                  <p className="ios-header mt-8 px-1">Built with</p>
                  <ul className="flex flex-wrap gap-2">
                    {project.stack.map((s) => (
                      <li key={s} className="chip">
                        {s}
                      </li>
                    ))}
                  </ul>

                  {next && total > 1 && (
                    <button
                      type="button"
                      onClick={() => onNavigate?.(next)}
                      className="group mt-10 flex w-full cursor-pointer items-center gap-4 rounded-2xl bg-[var(--surface-2)] p-3 pr-4 text-left transition-colors hover:bg-[var(--fill)]"
                    >
                      <img src={next.image} alt="" className="app-icon h-14 w-14 shrink-0 object-cover" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[0.8rem] text-[var(--text-muted)]">Next project</span>
                        <span className="block truncate font-semibold tracking-[-0.01em]">{next.shortTitle}</span>
                      </span>
                      <FiChevronRight size={20} className="ios-chevron transition-transform duration-300 group-hover:translate-x-0.5" />
                    </button>
                  )}
                </div>
              </Motion.div>
            </div>
          </Motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}
