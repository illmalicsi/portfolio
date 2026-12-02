import { useEffect, useState } from 'react'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { FiChevronRight, FiCommand, FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi'
import { soundFx } from '../../utils/sound'
import Wordmark from '../ui/Wordmark/Wordmark'

export const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'blog', label: 'Blog' },
  { id: 'contact', label: 'Contact' },
]

interface NavbarProps {
  activeSection: string
  theme: 'dark' | 'light'
  toggleTheme: () => void
  onOpenCommandPalette: () => void
}

export default function Navbar({ activeSection, theme, toggleTheme, onOpenCommandPalette }: NavbarProps) {
  const [compact, setCompact] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  // Like an iOS 26 tab bar: the capsule narrows while scrolling down and widens again on the way up
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 8) return
      setCompact(y > 240 && y > last)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isDark = theme === 'dark'

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <Motion.nav
        initial={false}
        animate={{ maxWidth: compact && !menuOpen ? 820 : 1120 }}
        transition={{ type: 'spring', stiffness: 260, damping: 30 }}
        className="liquid liquid-strong mx-auto flex h-14 items-center justify-between gap-4 rounded-full pr-2.5 pl-5"
      >
        <Wordmark />

        {/* Segmented-style section switcher with a sliding thumb */}
        <ul className="hidden items-center gap-0.5 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => soundFx.playClick()}
                  className={`relative isolate block rounded-full px-3.5 py-1.5 text-[0.9rem] font-medium transition-colors ${
                    active ? 'text-[var(--text)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {active && (
                    <Motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-white/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_2px_8px_rgba(0,0,0,0.12)] dark:bg-white/15 dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  {item.label}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="hidden h-8 cursor-pointer items-center gap-1 rounded-full bg-[var(--fill)] px-3 text-[0.8rem] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text)] sm:flex"
            aria-label="Open command palette"
          >
            <FiCommand size={12} />K
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label="Dark mode"
            data-theme-toggle
            onClick={() => {
              soundFx.playToggle()
              toggleTheme()
            }}
            className="ios-switch"
          >
            <span className="knob">{isDark ? <FiMoon size={13} /> : <FiSun size={13} />}</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[var(--fill)] text-[var(--text)] md:hidden"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <FiX size={17} /> : <FiMenu size={17} />}
          </button>
        </div>
      </Motion.nav>

      <AnimatePresence>
        {menuOpen && (
          <Motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="mx-auto mt-2 max-w-[1120px] md:hidden"
          >
            <ul className="liquid liquid-strong ios-sep overflow-hidden rounded-[1.6rem]">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => setMenuOpen(false)}
                    className={`ios-row ios-row-btn text-[1.05rem] ${activeSection === item.id ? 'font-semibold text-[var(--accent)]' : ''}`}
                  >
                    <span className="flex-1">{item.label}</span>
                    <FiChevronRight size={18} className="ios-chevron" />
                  </a>
                </li>
              ))}
            </ul>
          </Motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
