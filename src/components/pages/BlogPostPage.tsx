import { useEffect, useRef, useState } from 'react'
import { motion as Motion } from 'framer-motion'
import {
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiCopy,
  FiShare,
  FiZap,
} from 'react-icons/fi'
import { soundFx } from '../../utils/sound'
import { prefersReducedMotion } from '../../config/motion'
import { hackathonBlogPosts } from '../../data/hackathonBlogData'
import type { HackathonBlogPost, HackathonChapter } from '../../data/hackathonBlogData'

const PUSH_SPRING = { type: 'spring', stiffness: 300, damping: 34, mass: 0.9 } as const
/** Same image as the favicon (public/android-chrome-192x192.png) */
const AUTHOR_AVATAR = '/android-chrome-192x192.png'

interface BlogPostPageProps {
  post: HackathonBlogPost
  onBack: () => void
  onSelectPost?: (id: string) => void
  theme?: 'dark' | 'light'
}

const chapterId = (n: string) => `chapter-${n}`

function CodeWindow({ lang, content }: { lang: string; content: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    soundFx.playClick()
    navigator.clipboard?.writeText(content).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    })
  }
  return (
    <figure className="code-window my-7">
      <figcaption className="flex items-center gap-3 border-b border-hairline px-4 py-2.5">
        <span aria-hidden className="flex gap-1.5">
          <i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="code-font text-[0.75rem] text-[var(--text-muted)]">{lang}</span>
        <button
          type="button"
          onClick={copy}
          className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.75rem] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--fill)] hover:text-[var(--text)]"
          aria-label="Copy code"
        >
          {copied ? <FiCheck size={13} /> : <FiCopy size={13} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </figcaption>
      <pre className="overflow-x-auto px-4 py-4 text-[0.84rem] leading-[1.7]" tabIndex={0}>
        <code className="code-font">{content}</code>
      </pre>
    </figure>
  )
}

function Chapter({ chapter, index, total, reached }: { chapter: HackathonChapter; index: number; total: number; reached: boolean }) {
  const last = index === total - 1
  return (
    <section id={chapterId(chapter.number)} data-chapter={index} className="relative scroll-mt-24 pb-14 pl-14 sm:pl-[4.5rem]">
      {/* Progress rail connecting the step tiles */}
      {!last && (
        <span aria-hidden className="absolute top-12 bottom-0 left-[1.2rem] w-[2px] overflow-hidden rounded-full bg-[var(--hairline-faint)] sm:left-[1.45rem]">
          <span
            className="block h-full w-full origin-top bg-[var(--accent)] transition-transform duration-700 ease-out"
            style={{ transform: `scaleY(${reached ? 1 : 0})` }}
          />
        </span>
      )}
      <span
        aria-hidden
        className={`step-tile absolute top-0 left-0 ${reached ? 'step-tile-on' : ''}`}
      >
        {chapter.number}
      </span>

      <p className="text-eyebrow text-[0.75rem]">
        Step {index + 1} of {total}
        {chapter.timing ? ` · ${chapter.timing}` : ''}
      </p>
      <h2 className="mt-1 text-[1.45rem] font-bold leading-tight tracking-[-0.02em] sm:text-[1.75rem]">{chapter.title}</h2>

      <div className="mt-5 max-w-[65ch] space-y-5 text-[1.0625rem] leading-[1.8] text-[var(--text-muted)]">
        {chapter.paragraphs.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      {chapter.bullets && chapter.bullets.length > 0 && (
        <ul className="mt-6 max-w-[65ch] space-y-3">
          {chapter.bullets.map((b) => (
            <li key={b} className="flex gap-3 text-[1rem] leading-relaxed">
              <span className="mt-[0.35rem] grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                <FiCheck size={10} strokeWidth={3} />
              </span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}

      {chapter.code && <CodeWindow lang={chapter.code.lang} content={chapter.code.content} />}

      {chapter.image && (
        <figure className="my-8">
          <img src={chapter.image} alt={chapter.title} className="max-h-[400px] w-full rounded-2xl object-cover object-center" />
          {chapter.imageCaption && (
            <figcaption className="mt-2.5 text-[0.85rem] text-[var(--text-muted)]">{chapter.imageCaption}</figcaption>
          )}
        </figure>
      )}

      {chapter.keyHighlight && (
        <aside className="mt-7 flex max-w-[65ch] gap-3 rounded-2xl bg-[var(--accent-soft)] px-4 py-4 sm:px-5">
          <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--accent)] text-white">
            <FiZap size={14} />
          </span>
          <p className="text-[0.95rem] leading-relaxed">
            <span className="block text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">Key point</span>
            {chapter.keyHighlight}
          </p>
        </aside>
      )}
    </section>
  )
}

export default function BlogPostPage({ post, onBack, onSelectPost }: BlogPostPageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [readProgress, setReadProgress] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const [copied, setCopied] = useState(false)
  const [active, setActive] = useState(0)
  const reduced = prefersReducedMotion()

  const idx = hackathonBlogPosts.findIndex((p) => p.id === post.id)
  const next = hackathonBlogPosts.length > 1 ? hackathonBlogPosts[(idx + 1) % hackathonBlogPosts.length] : null

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0
      containerRef.current.focus({ preventScroll: true })
    }
  }, [post.id])

  // Reading progress plus which numbered step is on screen
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const handleScroll = () => {
      setScrolled(el.scrollTop > 180)
      const scrollable = el.scrollHeight - el.clientHeight
      if (scrollable > 0) setReadProgress(Math.min(1, Math.max(0, el.scrollTop / scrollable)))

      const line = el.getBoundingClientRect().top + el.clientHeight * 0.4
      let current = 0
      el.querySelectorAll<HTMLElement>('[data-chapter]').forEach((s) => {
        if (s.getBoundingClientRect().top <= line) current = Number(s.dataset.chapter)
      })
      setActive(current)
    }
    handleScroll()
    el.addEventListener('scroll', handleScroll, { passive: true })
    return () => el.removeEventListener('scroll', handleScroll)
  }, [post.id])

  // Freeze the page behind and pause Lenis while reading
  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis
    lenis?.stop?.()
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = originalOverflow
      lenis?.start?.()
    }
  }, [])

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

  const goToChapter = (n: string) => {
    soundFx.playClick()
    const el = containerRef.current
    const target = el?.querySelector<HTMLElement>(`#${chapterId(n)}`)
    if (!el || !target) return
    const top = target.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 88
    el.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
  }

  const contents = (
    <ol className="space-y-0.5">
      {post.chapters.map((c, i) => (
        <li key={c.number}>
          <button
            type="button"
            onClick={() => goToChapter(c.number)}
            aria-current={i === active ? 'step' : undefined}
            className={`flex w-full cursor-pointer items-start gap-3 rounded-xl px-2.5 py-2 text-left text-[0.9rem] leading-snug transition-colors hover:bg-[var(--fill)] ${
              i === active ? 'text-[var(--text)]' : 'text-[var(--text-muted)]'
            }`}
          >
            <span
              className={`mt-px grid h-5 w-7 shrink-0 place-items-center rounded-md text-[0.68rem] font-bold tabular-nums transition-colors ${
                i <= active ? 'bg-[var(--accent)] text-white' : 'bg-[var(--fill)]'
              }`}
            >
              {c.number}
            </span>
            <span className={i === active ? 'font-semibold' : ''}>{c.title}</span>
          </button>
        </li>
      ))}
    </ol>
  )

  return (
    <Motion.div
      initial={reduced ? { opacity: 0 } : { x: '100%' }}
      animate={reduced ? { opacity: 1 } : { x: 0 }}
      exit={reduced ? { opacity: 0 } : { x: '100%' }}
      transition={reduced ? { duration: 0.2 } : PUSH_SPRING}
      ref={containerRef}
      data-lenis-prevent="true"
      tabIndex={-1}
      className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain bg-[var(--bg)] text-[var(--text)] shadow-[-24px_0_60px_-24px_rgba(0,0,0,0.45)] outline-none"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      {/* iOS 26 navigation: floating glass buttons over a soft scroll-edge fade */}
      <header className="sticky top-0 z-50 w-full">
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(to_bottom,var(--bg)_55%,transparent)] transition-opacity duration-300 ${
            scrolled ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div className="relative mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-3 sm:px-6">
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

      <div className="pointer-events-none fixed top-0 right-0 left-0 z-[60] h-[2px]">
        <div className="h-full origin-left bg-[var(--accent)] transition-transform duration-75" style={{ transform: `scaleX(${readProgress})` }} />
      </div>

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-8 sm:pt-14">
        {/* Title card */}
        <div className="mx-auto max-w-3xl lg:mx-0 lg:ml-[calc(16rem+3rem)]">
          <span className="plate inline-flex items-center px-3 py-1 text-[0.75rem] font-semibold">{post.timeBadge}</span>
          <h1 className="text-display mt-5">{post.title}</h1>
          <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-[var(--text-muted)]">{post.subtitle}</p>

          <div className="mt-7 flex items-center gap-3">
            <img
              src={AUTHOR_AVATAR}
              alt={post.author.name}
              width={44}
              height={44}
              className="h-11 w-11 rounded-full object-cover ring-2 ring-[var(--surface)] shadow-[0_2px_10px_rgba(0,0,0,0.12)]"
            />
            <div className="min-w-0">
              <p className="text-[0.95rem] font-semibold">{post.author.name}</p>
              <p className="text-[0.8rem] text-[var(--text-muted)]">
                {post.date} · {post.readTime} · {post.chapters.length} steps
              </p>
            </div>
          </div>
        </div>

        {post.heroImage && (
          <figure className="mx-auto mt-10 max-w-3xl lg:mx-0 lg:ml-[calc(16rem+3rem)]">
            <img src={post.heroImage} alt={post.title} className="max-h-[480px] w-full rounded-3xl object-cover object-center" />
            {post.heroCaption && <figcaption className="mt-3 text-[0.85rem] text-[var(--text-muted)]">{post.heroCaption}</figcaption>}
          </figure>
        )}

        <div className="mt-10 lg:grid lg:grid-cols-[16rem_1fr] lg:gap-12">
          {/* Contents: sticky side list on desktop, a card on smaller screens */}
          <nav aria-label="In this post" className="hidden lg:block">
            <div className="sticky top-24 rounded-3xl bg-[var(--surface)] p-3">
              <p className="px-2.5 pt-1 pb-2 text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">In this post</p>
              {contents}
              <div className="mx-2.5 mt-3 mb-1 h-1 overflow-hidden rounded-full bg-[var(--fill)]">
                <div className="h-full origin-left rounded-full bg-[var(--accent)]" style={{ transform: `scaleX(${readProgress})` }} />
              </div>
            </div>
          </nav>

          <div className="mx-auto max-w-3xl lg:mx-0">
            <nav aria-label="In this post" className="mb-10 rounded-3xl bg-[var(--surface)] p-3 lg:hidden">
              <p className="px-2.5 pt-1 pb-2 text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">In this post</p>
              {contents}
            </nav>

            {post.stats && post.stats.length > 0 && (
              <dl className="mb-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-[var(--hairline-faint)] sm:grid-cols-4">
                {post.stats.map((stat) => (
                  <div key={stat.label} className="bg-[var(--surface)] px-4 py-3">
                    <dt className="text-eyebrow text-[0.7rem]">{stat.label}</dt>
                    <dd className="mt-1 text-lg font-bold">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {/* Intro */}
            <article className="rounded-[2rem] bg-[var(--surface)] px-5 pt-8 pb-4 sm:px-10 sm:pt-10">
              <p className="mb-12 max-w-[60ch] text-[clamp(1.15rem,2vw,1.35rem)] leading-relaxed font-medium text-balance">{post.excerpt}</p>

              {post.chapters.map((chapter, i) => (
                <Chapter key={chapter.number} chapter={chapter} index={i} total={post.chapters.length} reached={i <= active} />
              ))}
            </article>

            <section className="mt-6 rounded-[2rem] bg-[var(--accent-fill)] p-6 text-white sm:p-8">
              <p className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] opacity-80">Key takeaway</p>
              <p className="mt-2 max-w-[60ch] text-[1.15rem] leading-relaxed font-medium">{post.keyTakeaway}</p>
            </section>

            {post.quote && (
              <figure className="mt-14 text-center">
                <blockquote className="text-[clamp(1.3rem,2.4vw,1.75rem)] font-bold leading-snug tracking-[-0.02em] text-balance">
                  &ldquo;{post.quote.text}&rdquo;
                </blockquote>
                <figcaption className="text-eyebrow mt-4">{post.quote.attribution}</figcaption>
              </figure>
            )}

            <ul className="mt-10 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <li key={tag} className="chip">
                  #{tag}
                </li>
              ))}
            </ul>

            {next && onSelectPost && (
              <button
                type="button"
                onClick={() => onSelectPost(next.id)}
                className="group mt-10 flex w-full cursor-pointer items-center gap-4 rounded-3xl bg-[var(--surface)] p-5 text-left transition-transform duration-300 active:scale-[0.98]"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">Up next</span>
                  <span className="mt-1 block text-[1.1rem] font-semibold leading-snug transition-colors group-hover:text-[var(--accent)]">
                    {next.title}
                  </span>
                  <span className="mt-1 block text-[0.8rem] text-[var(--text-muted)]">
                    {next.date} · {next.readTime}
                  </span>
                </span>
                <FiChevronRight size={22} className="shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5" />
              </button>
            )}
          </div>
        </div>
      </main>
    </Motion.div>
  )
}
