import { useEffect, useState } from 'react'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { FiCommand, FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi'
import { PRIMARY_EASE_CURVE } from '../../config/motion'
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
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const iconButton =
    'flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-[var(--text-muted)] transition-colors hover:border-[var(--text)] hover:text-[var(--text)] cursor-pointer'

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled || menuOpen
          ? 'border-b border-hairline bg-[color-mix(in_srgb,var(--bg)_78%,transparent)] backdrop-blur-xl'
          : 'border-b border-transparent'
      }`}
    >
      <nav className="container-page flex h-16 items-center justify-between">
        <Wordmark />

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => soundFx.playClick()}
                  className={`relative rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                    active ? 'text-[var(--text)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {active && (
                    <Motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-[var(--hairline-faint)] ring-1 ring-[var(--hairline)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  {item.label}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="hidden h-9 items-center gap-2 rounded-full border border-hairline px-3 font-mono text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--text)] hover:text-[var(--text)] sm:flex cursor-pointer"
            aria-label="Open command palette"
          >
            <FiCommand size={12} />K
          </button>
          <button
            type="button"
            onClick={() => {
              soundFx.playToggle()
              toggleTheme()
            }}
            className={`${iconButton} overflow-hidden`}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            data-theme-toggle
          >
            <AnimatePresence mode="wait" initial={false}>
              <Motion.span
                key={theme}
                className="flex"
                initial={{ rotate: -120, scale: 0.4, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 120, scale: 0.4, opacity: 0 }}
                transition={{ duration: 0.35, ease: PRIMARY_EASE_CURVE }}
              >
                {theme === 'dark' ? <FiSun size={15} /> : <FiMoon size={15} />}
              </Motion.span>
            </AnimatePresence>
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className={`${iconButton} md:hidden`}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <FiX size={16} /> : <FiMenu size={16} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <Motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: PRIMARY_EASE_CURVE }}
            className="overflow-hidden md:hidden"
          >
            <ul className="container-page flex flex-col pb-6">
              {NAV_ITEMS.map((item) => (
                <li key={item.id} className="border-t border-hairline">
                  <a
                    href={`#${item.id}`}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center justify-between py-4 text-2xl tracking-tight ${
                      activeSection === item.id ? 'text-[var(--text)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {item.label}
                    <span className="font-mono text-xs text-[var(--text-subtle)]">↗</span>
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
