import { prefersReducedMotion } from '../config/motion'
import { smoothScrollTo } from './scroll'

export const LAUNCH_EVENT = 'page-launch'

export interface LaunchDetail {
  hash: string
  rect: { top: number; left: number; width: number; height: number } | null
}

/**
 * Go to a section with the iOS app-launch transition: the tapped element grows
 * into a full-screen splash, the page moves underneath, then the splash zooms away.
 * Falls back to a smooth scroll with reduced motion or when no layer is listening.
 */
export function launchTo(hash: string, origin?: Element | null) {
  if (typeof window === 'undefined') return
  const target = document.querySelector(hash)
  if (!target) return

  const layerReady = document.documentElement.dataset.launchLayer === 'ready'
  if (prefersReducedMotion() || !layerReady) {
    smoothScrollTo(hash)
    return
  }

  const box = origin?.getBoundingClientRect()
  const rect = box && box.width > 0 ? { top: box.top, left: box.left, width: box.width, height: box.height } : null
  window.dispatchEvent(new CustomEvent<LaunchDetail>(LAUNCH_EVENT, { detail: { hash, rect } }))
}

/** Jump straight to a section, no animation (used while the splash covers the page). */
export function jumpTo(hash: string, offset = -60) {
  const el = document.querySelector(hash)
  if (!el) return
  const top = hash === '#home' ? 0 : el.getBoundingClientRect().top + window.scrollY + offset
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: number, o?: unknown) => void } }).__lenis
  if (lenis) lenis.scrollTo(Math.max(0, top), { immediate: true, force: true })
  else window.scrollTo({ top: Math.max(0, top), behavior: 'instant' as ScrollBehavior })
}
