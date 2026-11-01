import { flushSync } from 'react-dom'
import { prefersReducedMotion, PRIMARY_EASE_STRING } from '../config/motion'

export type Theme = 'dark' | 'light'

/** Applies the theme classes to <html> immediately (no waiting on React effects). */
export function applyThemeClasses(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('theme-light', theme === 'light')
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
}

/**
 * Switches theme with a circular reveal that grows out of the theme toggle
 * button. Uses the View Transitions API; falls back to an instant switch when
 * it isn't supported or the user prefers reduced motion.
 */
export function switchThemeWithTransition(next: Theme, setTheme: (t: Theme) => void) {
  const apply = () => {
    applyThemeClasses(next)
    flushSync(() => setTheme(next))
  }

  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } }
  if (!doc.startViewTransition || prefersReducedMotion()) {
    apply()
    return
  }

  const toggle = document.querySelector<HTMLElement>('[data-theme-toggle]')
  const rect = toggle?.getBoundingClientRect()
  const visible = rect && rect.width > 0
  const x = visible ? rect.left + rect.width / 2 : window.innerWidth / 2
  const y = visible ? rect.top + rect.height / 2 : 0
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))

  const root = document.documentElement
  root.classList.add('theme-switching')

  const transition = doc.startViewTransition(apply)
  transition.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 800, easing: PRIMARY_EASE_STRING, pseudoElement: '::view-transition-new(root)' }
      )
    })
    .catch(() => {})
  transition.finished.finally(() => root.classList.remove('theme-switching'))
}
