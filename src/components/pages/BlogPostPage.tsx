import { useEffect, useRef, useState } from 'react'
import { motion as Motion } from 'framer-motion'
import {
  FiChevronLeft,
  FiClock,
  FiCalendar,
  FiMapPin,
  FiShare,
  FiAward,
} from 'react-icons/fi'
import { soundFx } from '../../utils/sound'
import { prefersReducedMotion } from '../../config/motion'

const PUSH_SPRING = { type: 'spring', stiffness: 300, damping: 34, mass: 0.9 } as const
import type { HackathonBlogPost } from '../../data/hackathonBlogData'
import logoImg from '../../assets/logo.jpg'

interface BlogPostPageProps {
  post: HackathonBlogPost
  onBack: () => void
  onSelectPost?: (id: string) => void
  theme?: 'dark' | 'light'
}

export default function BlogPostPage({
  post,
  onBack,
}: BlogPostPageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [readProgress, setReadProgress] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const [copied, setCopied] = useState(false)
  const reduced = prefersReducedMotion()

  // Scroll container to top on mount
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0
      containerRef.current.focus({ preventScroll: true })
    }
  }, [post.id])

  // Track reading progress inside scrollable container
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const handleScroll = () => {
      setScrolled(el.scrollTop > 180)
      const scrollable = el.scrollHeight - el.clientHeight
      if (scrollable > 0) {
        setReadProgress(Math.min(1, Math.max(0, el.scrollTop / scrollable)))
      }
    }

    el.addEventListener('scroll', handleScroll, { passive: true })
    return () => el.removeEventListener('scroll', handleScroll)
  }, [])

  // Prevent background body scroll & pause Lenis while reading
  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis
    if (lenis && typeof lenis.stop === 'function') {
      lenis.stop()
    }
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = originalOverflow
      if (lenis && typeof lenis.start === 'function') {
        lenis.start()
      }
    }
  }, [])

  // Pressing Escape returns to the home page
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundFx.playClick()
        onBack()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onBack])

  const handleShare = () => {
    soundFx.playClick()
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <Motion.div
      initial={reduced ? { opacity: 0 } : { x: '100%' }}
      animate={reduced ? { opacity: 1 } : { x: 0 }}
      exit={reduced ? { opacity: 0 } : { x: '100%' }}
      transition={reduced ? { duration: 0.2 } : PUSH_SPRING}
      ref={containerRef}
      data-lenis-prevent="true"
      tabIndex={-1}
      className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain bg-[var(--surface)] text-[var(--text)] shadow-[-24px_0_60px_-24px_rgba(0,0,0,0.45)] outline-none"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      {/* iOS navigation bar: the title fades in once the large title scrolls away */}
      {/* iOS 26 navigation: floating glass buttons over a soft scroll-edge fade */}
      <header className="sticky top-0 z-50 w-full">
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(to_bottom,var(--surface)_55%,transparent)] transition-opacity duration-300 ${
            scrolled ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div className="relative mx-auto grid h-16 max-w-5xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-3 sm:px-6">
          <button
            type="button"
            aria-label="Back"
            onClick={() => {
              soundFx.playClick()
              onBack()
            }}
            className="liquid liquid-strong group grid h-11 w-11 cursor-pointer place-items-center justify-self-start rounded-full text-[var(--text)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-110"
          >
            <FiChevronLeft className="-ml-0.5 transition-transform duration-300 group-hover:-translate-x-0.5" size={24} />
          </button>

          <span
            className={`max-w-[46vw] truncate text-[0.95rem] font-semibold transition-all duration-300 sm:max-w-md ${
              scrolled ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
            }`}
            aria-hidden={!scrolled}
          >
            {post.title}
          </span>

          <button
            type="button"
            onClick={handleShare}
            className="liquid liquid-strong flex h-11 min-w-11 cursor-pointer items-center justify-center justify-self-end rounded-full px-3 text-[0.9rem] font-medium text-[var(--text)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-110"
            title="Copy article link"
          >
            {copied ? 'Copied' : <FiShare size={18} aria-label="Share" />}
          </button>
        </div>
      </header>

      {/* Reading progress along the top edge */}
      <div className="pointer-events-none fixed top-0 right-0 left-0 z-[60] h-[2px]">
        <div className="h-full origin-left bg-[var(--accent)] transition-transform duration-75" style={{ transform: `scaleX(${readProgress})` }} />
      </div>

      <main className="mx-auto max-w-5xl px-4 pb-24 pt-12 sm:px-8 sm:pt-20">
        {/* Title block */}
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="plate inline-flex items-center gap-1.5 px-2.5 py-1 text-[0.75rem] font-bold uppercase tracking-[0.08em]">
              <FiAward size={12} /> {post.timeBadge}
            </span>
            <span className="text-eyebrow flex items-center gap-1.5">
              <FiCalendar size={12} /> {post.date}
            </span>
            <span className="text-eyebrow flex items-center gap-1.5">
              <FiClock size={12} /> {post.readTime}
            </span>
          </div>

          <h1 className="text-display mt-6">
            {post.title}
          </h1>

          <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-[var(--text-muted)]">{post.subtitle}</p>

          <div className="text-eyebrow mt-8 flex items-center justify-between gap-4 border-t border-hairline pt-4">
            <div className="flex items-center gap-3">
              <div className="relative h-8 w-8 overflow-hidden rounded-md border border-hairline">
                <img src={logoImg} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="normal-case tracking-normal">
                <p className="text-sm font-semibold text-[var(--text)]">{post.author.name}</p>
                <p className="text-xs text-[var(--text-muted)]">{post.author.affiliation}</p>
              </div>
            </div>
            <div className="hidden items-center gap-1.5 sm:flex">
              <FiMapPin size={12} />
              <span>Davao City, PH</span>
            </div>
          </div>
        </div>

        {/* Mounted hero photograph */}
        <figure className="mx-auto my-12 max-w-4xl">
          <img src={post.heroImage} alt={post.title} className="max-h-[520px] w-full rounded-2xl object-cover object-center" />
          <figcaption className="mt-3 text-[0.85rem] text-[var(--text-muted)]">{post.heroCaption}</figcaption>
        </figure>

        {/* Ledger of the numbers */}
        <dl className="mx-auto grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-xl border border-hairline bg-[var(--hairline)] sm:grid-cols-4">
          {post.stats.map((stat) => (
            <div key={stat.label} className="bg-[var(--bg)] px-4 py-3">
              <dt className="text-eyebrow text-[0.68rem]">{stat.label}</dt>
              <dd className="mt-1 font-display text-xl">{stat.value}</dd>
            </div>
          ))}
        </dl>

        {/* Lead */}
        <p className="font-display mx-auto mt-14 max-w-3xl text-[clamp(1.3rem,2.4vw,1.75rem)] leading-snug text-balance">
          <span className="emph" aria-hidden>&ldquo;</span>
          {post.excerpt}
          <span className="emph" aria-hidden>&rdquo;</span>
        </p>

        {/* Chapters */}
        <article className="mx-auto mt-16 max-w-3xl">
          {post.chapters.map((chapter) => (
            <section key={chapter.number} className="grid gap-4 border-t border-hairline py-12 md:grid-cols-[7rem_1fr] md:gap-10">
              <div className="md:sticky md:top-24 md:self-start">
                <span className="font-display block text-5xl leading-none text-[var(--accent)]">{chapter.number}</span>
                <span className="text-eyebrow mt-3 block text-[0.7rem]">{chapter.timing}</span>
              </div>

              <div>
                <h2 className="font-display text-2xl leading-tight sm:text-3xl">{chapter.title}</h2>

                <div className="mt-5 max-w-[65ch] space-y-5 text-[1.0625rem] leading-[1.8] text-[var(--text-muted)]">
                  {chapter.paragraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>

                {chapter.image && (
                  <figure className="my-8">
                    <img src={chapter.image} alt={chapter.title} className="max-h-[400px] w-full rounded-xl object-cover object-center" />
                    {chapter.imageCaption && (
                      <figcaption className="mt-2.5 text-[0.85rem] text-[var(--text-muted)]">{chapter.imageCaption}</figcaption>
                    )}
                  </figure>
                )}

                {chapter.keyHighlight && (
                  <p className="note mt-6 px-4 py-3 text-[0.85rem] leading-relaxed">
                    <span className="mr-2 font-bold uppercase tracking-[0.08em]">Noted:</span>
                    {chapter.keyHighlight}
                  </p>
                )}
              </div>
            </section>
          ))}

          {/* Takeaway */}
          <section className="mt-4 rounded-2xl bg-[var(--accent-soft)] p-6 sm:p-8">
            <h2 className="font-display text-2xl">Core engineering takeaway</h2>
            <p className="mt-3 max-w-[60ch] text-base leading-relaxed">{post.keyTakeaway}</p>
          </section>

          {/* Quote */}
          <figure className="mt-14 text-center">
            <blockquote className="font-display text-[clamp(1.3rem,2.4vw,1.75rem)] leading-snug text-balance">
              &ldquo;{post.quote.text}&rdquo;
            </blockquote>
            <figcaption className="text-eyebrow mt-4">{post.quote.attribution}</figcaption>
          </figure>

          <ul className="mt-12 flex flex-wrap justify-center gap-2 border-t border-hairline pt-8">
            {post.tags.map((tag) => (
              <li key={tag} className="chip">
                #{tag}
              </li>
            ))}
          </ul>
        </article>
      </main>
    </Motion.div>
  )
}










