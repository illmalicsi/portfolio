import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import Navbar from './components/layout/Navbar'
import CommandPalette from './components/layout/CommandPalette'
import ScrollProgress from './components/ui/ScrollProgress'
import LiquidGlass from './components/ui/LiquidGlass'
import PageTransition from './components/layout/PageTransition'

import Hero from './components/sections/Hero'
import SelectedWork from './components/sections/SelectedWork'
import About from './components/sections/About'
import Blog from './components/sections/Blog'
import BottomScreenCat from './components/ui/BottomScreenCat'
import Timeline from './components/sections/Timeline'
import Contact from './components/sections/Contact'
import GithubContributions from './components/sections/GithubContributions'
import BlogPostPage from './components/pages/BlogPostPage'
import { hackathonBlogPosts } from './data/hackathonBlogData'

import { prefersReducedMotion, isTouchDevice } from './config/motion'
import { soundFx } from './utils/sound'
import { launchTo } from './utils/pageTransition'
import { switchThemeWithTransition } from './utils/themeTransition'

gsap.registerPlugin(ScrollTrigger)

const sectionIds = ['home', 'about', 'projects', 'experience', 'blog', 'contributions', 'contact']
const themeKey = 'portfolio-theme'

function getInitialTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'light'
  const params = new URLSearchParams(window.location.search)
  const queryTheme = params.get('theme')
  if (queryTheme === 'dark' || queryTheme === 'light') return queryTheme
  const storedTheme = window.localStorage.getItem(themeKey)
  if (storedTheme === 'light' || storedTheme === 'dark') return storedTheme
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export default function App() {
  const [activeSection, setActiveSection] = useState('home')
  const [theme, setTheme] = useState<'dark' | 'light'>(getInitialTheme)
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)
  const [isSoundOn, setIsSoundOn] = useState(() => soundFx.isEnabled())

  const [activeBlogSlug, setActiveBlogSlug] = useState<string | null>(() => {
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#blog/')) {
      return window.location.hash.replace('#blog/', '')
    }
    return null
  })

  // iOS push: the page slides back and dims while a post slides in over it, and returns on Back
  const readerOpen = activeBlogSlug !== null
  const wasReaderOpen = useRef(readerOpen)
  useEffect(() => {
    if (wasReaderOpen.current === readerOpen) return
    wasReaderOpen.current = readerOpen
    const main = document.querySelector('main')
    if (!main || prefersReducedMotion()) return
    const front = { transform: 'translateX(0)', opacity: 1 }
    const behind = { transform: 'translateX(-14%)', opacity: 0.45 }
    main.getAnimations().forEach((a) => a.cancel())
    const easing = 'cubic-bezier(0.32, 0.72, 0, 1)'
    if (readerOpen) main.animate([front, behind], { duration: 560, easing, fill: 'forwards' })
    else main.animate([behind, front], { duration: 520, easing })
  }, [readerOpen])

  // Synchronize browser history / URL hash with blog article view
  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash.startsWith('#blog/')) {
        const slug = window.location.hash.replace('#blog/', '')
        setActiveBlogSlug(slug)
      } else {
        setActiveBlogSlug(null)
      }
    }

    window.addEventListener('hashchange', handleHash)
    window.addEventListener('popstate', handleHash)
    return () => {
      window.removeEventListener('hashchange', handleHash)
      window.removeEventListener('popstate', handleHash)
    }
  }, [])

  const handleOpenBlogPost = (slug: string) => {
    soundFx.playClick()
    window.location.hash = `#blog/${slug}`
    setActiveBlogSlug(slug)
  }

  const handleBackFromBlog = () => {
    soundFx.playClick()
    setActiveBlogSlug(null)
    window.location.hash = '#home'
    window.scrollTo({ top: 0, behavior: 'instant' })
    const lenis = (window as unknown as { __lenis?: { scrollTo: (target: number | string, opts?: unknown) => void } }).__lenis
    if (lenis) {
      lenis.scrollTo(0, { immediate: true })
    }
    ScrollTrigger.refresh()
  }

  // ── Lenis Smooth Scroll Synced with GSAP ScrollTrigger (Desktop only) ──
  useEffect(() => {
    if (prefersReducedMotion() || isTouchDevice()) return

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    })

    ;(window as unknown as { __lenis?: unknown }).__lenis = lenis

    lenis.on('scroll', ScrollTrigger.update)

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(tickerCallback)
    gsap.ticker.lagSmoothing(500, 33)

    return () => {
      delete (window as unknown as { __lenis?: unknown }).__lenis
      lenis.destroy()
      gsap.ticker.remove(tickerCallback)
      ScrollTrigger.getAll().forEach((t) => t.kill())
    }
  }, [])

  // Pause Lenis when blog reader overlay is open so native scrolling takes over
  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis
    if (!lenis) return

    if (activeBlogSlug) {
      lenis.stop()
    } else {
      lenis.start()
    }
  }, [activeBlogSlug])

  // ── Smooth Anchor Click Delegation ──
  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest('a')
      if (!anchor) return

      const href = anchor.getAttribute('href')
      if (href && href.startsWith('#') && href.length > 1 && !href.startsWith('#blog/')) {
        const targetEl = document.querySelector(href)
        if (targetEl) {
          e.preventDefault()
          launchTo(href, anchor.querySelector('.dock-icon') ?? anchor)
        }
      }
    }

    document.addEventListener('click', handleAnchorClick)
    return () => document.removeEventListener('click', handleAnchorClick)
  }, [])

  // ── Refresh ScrollTrigger after DOM & assets settle ──
  useEffect(() => {
    const timer = setTimeout(() => {
      ScrollTrigger.refresh()
    }, 350)

    const handleLoad = () => {
      ScrollTrigger.refresh()
    }

    window.addEventListener('load', handleLoad)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('load', handleLoad)
    }
  }, [])

  // ── Intersection Observer for Active Nav Section ──
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        if (visible[0]) {
          setActiveSection(visible[0].target.id)
        }
      },
      {
        rootMargin: '-30% 0px -40% 0px',
        threshold: [0.15, 0.4, 0.75],
      }
    )

    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  // ── Theme Sync ──
  useEffect(() => {
    const isLightTheme = theme === 'light'
    document.documentElement.classList.toggle('theme-light', isLightTheme)
    document.documentElement.classList.toggle('dark', !isLightTheme)
    document.documentElement.style.colorScheme = isLightTheme ? 'light' : 'dark'
    window.localStorage.setItem(themeKey, theme)
  }, [theme])

  // ── Global Keyboard Shortcuts ──
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        soundFx.playClick()
        setIsCommandPaletteOpen((prev) => !prev)
      }

      const activeTag = document.activeElement?.tagName?.toLowerCase()
      if (['input', 'textarea', 'select'].includes(activeTag || '')) return

      if (e.key === 't' || e.key === 'T') {
        soundFx.playToggle()
        toggleTheme()
      } else if (e.key === 'm' || e.key === 'M') {
        toggleSound()
      } else if (/^[1-7]$/.test(e.key)) {
        launchTo(`#${sectionIds[Number(e.key) - 1]}`)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [theme])

  const toggleTheme = () => {
    // Read the live DOM state so rapid toggles never act on a stale closure
    const current = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    switchThemeWithTransition(current === 'dark' ? 'light' : 'dark', setTheme)
  }

  const toggleSound = () => {
    const nextState = soundFx.toggle()
    setIsSoundOn(nextState)
    return nextState
  }

  const activeBlogPost = activeBlogSlug
    ? hackathonBlogPosts.find((p) => p.id === activeBlogSlug) || hackathonBlogPosts[0]
    : null

  return (
    <div className="relative min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-200">
      <LiquidGlass />
      <PageTransition />
      <ScrollProgress />

      <Navbar
        activeSection={activeSection}
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      <main className="relative">
        <Hero />
        <About />
        <SelectedWork />
        <Timeline />
        <Blog onOpenPost={handleOpenBlogPost} />
        <GithubContributions theme={theme} />
        <Contact />
      </main>


      {/* Ambient companion cat walking along the bottom of the screen */}
      <BottomScreenCat theme={theme} />

      <AnimatePresence>
        {activeBlogPost && (
          <BlogPostPage
            key={activeBlogPost.id}
            post={activeBlogPost}
          onBack={handleBackFromBlog}
          onSelectPost={handleOpenBlogPost}
          theme={theme}
        />
      )}
      </AnimatePresence>

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        theme={theme}
        toggleTheme={toggleTheme}
        isSoundOn={isSoundOn}
        toggleSound={toggleSound}
      />
    </div>
  )
}


















