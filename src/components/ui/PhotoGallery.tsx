import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { FiArrowLeft, FiArrowRight, FiChevronLeft, FiChevronRight, FiX } from 'react-icons/fi'
import { PRIMARY_EASE_CURVE, prefersReducedMotion } from '../../config/motion'
import { useInView } from '../../hooks/useInView'

export interface Photo {
  img: string
  caption: string
}

interface PhotoGalleryProps {
  photos: Photo[]
}

const AUTOPLAY_MS = 4500

/**
 * Scroll-snap photo carousel (swipe, trackpad, mouse drag, buttons, dots,
 * gentle autoplay) with a keyboard-friendly lightbox.
 */
export default function PhotoGallery({ photos }: PhotoGalleryProps) {
  const trackRef = useRef<HTMLUListElement>(null)
  const inView = useInView(trackRef, '0px')
  const [current, setCurrent] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [active, setActive] = useState<number | null>(null)
  const drag = useRef({ down: false, startX: 0, startLeft: 0, moved: 0 })
  const [dragging, setDragging] = useState(false)

  const slideLeft = (track: HTMLUListElement, i: number) => {
    const slide = track.children[i] as HTMLElement | undefined
    if (!slide) return 0
    return slide.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft || '0')
  }

  const goTo = useCallback(
    (i: number) => {
      const track = trackRef.current
      if (!track) return
      const idx = (i + photos.length) % photos.length
      track.scrollTo({ left: slideLeft(track, idx), behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    },
    [photos.length]
  )

  // Derive the current slide from scroll position
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const max = track.scrollWidth - track.clientWidth
        if (track.scrollLeft >= max - 4) {
          setCurrent(photos.length - 1)
          return
        }
        let best = 0
        let bestDist = Infinity
        for (let i = 0; i < photos.length; i++) {
          const d = Math.abs(slideLeft(track, i) - track.scrollLeft)
          if (d < bestDist) {
            bestDist = d
            best = i
          }
        }
        setCurrent(best)
      })
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      track.removeEventListener('scroll', onScroll)
    }
  }, [photos.length])

  // Gentle autoplay while visible and idle
  useEffect(() => {
    if (!inView || hovered || dragging || active !== null || prefersReducedMotion()) return
    const id = setTimeout(() => goTo(current + 1), AUTOPLAY_MS)
    return () => clearTimeout(id)
  }, [inView, hovered, dragging, active, current, goTo])

  // Mouse drag (touch & trackpad use native scrolling)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !trackRef.current) return
    drag.current = { down: true, startX: e.clientX, startLeft: trackRef.current.scrollLeft, moved: 0 }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const track = trackRef.current
    if (!drag.current.down || !track) return
    const dx = e.clientX - drag.current.startX
    drag.current.moved = Math.max(drag.current.moved, Math.abs(dx))
    if (drag.current.moved > 4 && !dragging) setDragging(true)
    track.scrollLeft = drag.current.startLeft - dx
  }
  const endDrag = () => {
    if (!drag.current.down) return
    drag.current.down = false
    if (dragging) {
      setDragging(false)
      // Let snapping re-engage, then settle on the nearest slide
      requestAnimationFrame(() => goTo(current))
    }
  }

  const close = useCallback(() => setActive(null), [])
  const step = useCallback(
    (dir: number) => setActive((i) => (i === null ? i : (i + dir + photos.length) % photos.length)),
    [photos.length]
  )

  useEffect(() => {
    if (active === null) return
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis
    lenis?.stop()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      lenis?.start()
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [active, close, step])

  const navButton =
    'flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/80 backdrop-blur transition-colors hover:border-white hover:text-white cursor-pointer'
  const ctrlButton =
    'flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-[var(--text-muted)] transition-colors hover:border-[var(--text)] hover:text-[var(--text)] cursor-pointer'

  return (
    <>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false)
          endDrag()
        }}
        role="region"
        aria-roledescription="carousel"
        aria-label="Campus photos"
      >
        <ul
          ref={trackRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          className={`no-scrollbar relative flex gap-4 overflow-x-auto overscroll-x-contain ${
            dragging ? 'cursor-grabbing select-none' : 'snap-x snap-mandatory cursor-grab'
          }`}
        >
          {photos.map((photo, i) => (
            <li
              key={photo.img}
              className="w-[84%] shrink-0 snap-start sm:w-[60%] lg:w-[48%]"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${photos.length}`}
            >
              <button
                type="button"
                onClick={() => {
                  if (drag.current.moved > 4) return
                  setActive(i)
                }}
                className={`group relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-hairline transition-opacity duration-500 ${
                  i === current ? 'opacity-100' : 'opacity-60 hover:opacity-90'
                }`}
                aria-label={`Open photo: ${photo.caption}`}
              >
                <img
                  src={photo.img}
                  alt={photo.caption}
                  loading="lazy"
                  draggable={false}
                  className="pointer-events-none h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />
              </button>
              <p className="mt-3 flex gap-3 text-[13px] text-[var(--text-muted)]">
                <span className="font-mono text-[11px] leading-5 text-[var(--text-subtle)]">{String(i + 1).padStart(2, '0')}</span>
                {photo.caption}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {String(current + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-1.5">
              {photos.map((photo, i) => (
                <button
                  key={photo.img}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to photo ${i + 1}`}
                  aria-current={i === current}
                  className="group flex h-4 items-center cursor-pointer"
                >
                  <span
                    className={`block h-[3px] rounded-full transition-all duration-500 ${
                      i === current ? 'w-6 bg-[var(--accent)]' : 'w-3 bg-[var(--hairline)] group-hover:bg-[var(--text-subtle)]'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => goTo(current - 1)} className={ctrlButton} aria-label="Previous photo">
              <FiArrowLeft size={15} />
            </button>
            <button type="button" onClick={() => goTo(current + 1)} className={ctrlButton} aria-label="Next photo">
              <FiArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
          {active !== null && (
            <Motion.div
              className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              role="dialog"
              aria-modal="true"
              aria-label="Photo viewer"
            >
              <button type="button" onClick={close} className={`${navButton} absolute right-4 top-4`} aria-label="Close photo viewer">
                <FiX size={16} />
              </button>

              <Motion.figure
                key={active}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: PRIMARY_EASE_CURVE }}
                className="flex max-h-full max-w-4xl flex-col items-center"
                onClick={(e) => e.stopPropagation()}
              >
                <img
                  src={photos[active].img}
                  alt={photos[active].caption}
                  className="max-h-[78vh] w-auto rounded-xl object-contain"
                />
                <figcaption className="mt-4 flex items-center gap-3 text-sm text-white/80">
                  <span className="font-mono text-xs text-white/50">
                    {String(active + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
                  </span>
                  {photos[active].caption}
                </figcaption>
              </Motion.figure>

              <div className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 justify-between pointer-events-none">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    step(-1)
                  }}
                  className={`${navButton} pointer-events-auto`}
                  aria-label="Previous photo"
                >
                  <FiChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    step(1)
                  }}
                  className={`${navButton} pointer-events-auto`}
                  aria-label="Next photo"
                >
                  <FiChevronRight size={18} />
                </button>
              </div>
            </Motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  )
}
