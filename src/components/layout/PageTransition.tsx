import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { FiActivity, FiBookOpen, FiBriefcase, FiGrid, FiHome, FiMail, FiUser } from 'react-icons/fi'
import type { IconType } from 'react-icons'
import { jumpTo, LAUNCH_EVENT, type LaunchDetail } from '../../utils/pageTransition'

const SECTIONS: Record<string, { label: string; icon: IconType }> = {
  home: { label: 'Home', icon: FiHome },
  about: { label: 'About', icon: FiUser },
  projects: { label: 'Work', icon: FiGrid },
  experience: { label: 'Experience', icon: FiBriefcase },
  blog: { label: 'Blog', icon: FiBookOpen },
  contributions: { label: 'Activity', icon: FiActivity },
  contact: { label: 'Contact', icon: FiMail },
}

/** Apple's own sheet / app-launch curve */
const IOS_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)'
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * The iOS app-launch transition between sections. The tapped icon or link
 * expands into a full-screen splash (icon + section name), the page jumps to
 * the section behind it, and the splash zooms open and fades while the
 * section zooms into place.
 */
export default function PageTransition() {
  const [launch, setLaunch] = useState<(LaunchDetail & { key: number }) | null>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const counter = useRef(0)

  useEffect(() => {
    document.documentElement.dataset.launchLayer = 'ready'
    const onLaunch = (e: Event) => {
      if (busy.current) return
      busy.current = true
      setLaunch({ ...(e as CustomEvent<LaunchDetail>).detail, key: ++counter.current })
    }
    window.addEventListener(LAUNCH_EVENT, onLaunch)
    return () => {
      window.removeEventListener(LAUNCH_EVENT, onLaunch)
      delete document.documentElement.dataset.launchLayer
    }
  }, [])

  useLayoutEffect(() => {
    if (!launch) return
    const layer = layerRef.current
    const content = contentRef.current
    if (!layer || !content) return
    let cancelled = false

    const run = async () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const size = 96
      const r = launch.rect ?? { top: vh / 2 - size / 2, left: vw / 2 - size / 2, width: size, height: size }
      const radius = Math.min(r.height / 2, 26)
      const from = `inset(${r.top}px ${vw - r.left - r.width}px ${vh - r.top - r.height}px ${r.left}px round ${radius}px)`

      // 1. Cover: the tapped element grows into the splash
      const cover = layer.animate([{ clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], {
        duration: 560,
        easing: IOS_EASE,
        fill: 'forwards',
      })
      content.animate(
        [
          { transform: 'scale(0.45)', opacity: 0 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        { duration: 560, delay: 60, easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)', fill: 'forwards' }
      )
      await cover.finished
      if (cancelled) return
      await wait(140)
      if (cancelled) return

      // 2. Move the page while it is hidden, then zoom it into place
      jumpTo(launch.hash)
      const main = document.querySelector('main')
      if (main) {
        main.style.transformOrigin = `50% ${window.scrollY + vh / 2}px`
        main
          .animate(
            [
              { transform: 'scale(0.93)', opacity: 0.4 },
              { transform: 'scale(1)', opacity: 1 },
            ],
            { duration: 700, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          )
          .finished.then(() => main.style.removeProperty('transform-origin'))
          .catch(() => undefined)
      }

      // 3. Reveal: the splash zooms open and fades away
      content.animate(
        [
          { transform: 'scale(1)', opacity: 1 },
          { transform: 'scale(1.25)', opacity: 0 },
        ],
        { duration: 360, easing: 'ease-in', fill: 'forwards' }
      )
      const reveal = layer.animate(
        [
          { opacity: 1, transform: 'scale(1)' },
          { opacity: 0, transform: 'scale(1.08)' },
        ],
        { duration: 460, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }
      )
      await reveal.finished
      if (cancelled) return
      busy.current = false
      setLaunch(null)
    }

    run().catch(() => {
      busy.current = false
      setLaunch(null)
    })
    return () => {
      cancelled = true
      busy.current = false
    }
  }, [launch])

  if (!launch) return null
  const id = launch.hash.replace('#', '')
  const section = SECTIONS[id] ?? { label: id, icon: FiHome }
  const Icon = section.icon

  return (
    <div ref={layerRef} key={launch.key} className="launch-layer" aria-hidden="true" style={{ clipPath: 'inset(50% 50% 50% 50%)' }}>
      <div ref={contentRef} className="launch-content">
        <span className="launch-icon">
          <Icon />
        </span>
        <span className="launch-label">{section.label}</span>
      </div>
    </div>
  )
}
