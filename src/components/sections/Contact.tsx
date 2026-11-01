import { lazy, Suspense, useRef, useState } from 'react'
import { FiArrowUpRight, FiCheck, FiCopy } from 'react-icons/fi'
import { contactLinks, personalInfo } from '../../data/portfolioData'
import { useInView } from '../../hooks/useInView'
import { soundFx } from '../../utils/sound'
import Reveal from '../ui/Reveal'
import WebGLBoundary from '../three/WebGLBoundary'

const DotField = lazy(() => import('../three/DotField'))

interface ContactProps {
  theme: 'dark' | 'light'
}

export default function Contact({ theme }: ContactProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const inView = useInView(sectionRef)
  const [copied, setCopied] = useState(false)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email)
      soundFx.playClick()
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${personalInfo.email}`
    }
  }

  return (
    <section ref={sectionRef} id="contact" className="relative overflow-hidden">
      <div className="absolute inset-0">
        {inView && (
          <WebGLBoundary>
            <Suspense fallback={null}>
              <DotField theme={theme} active={inView} preset="footer" />
            </Suspense>
          </WebGLBoundary>
        )}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,var(--bg)_0%,color-mix(in_srgb,var(--bg)_80%,transparent)_45%,color-mix(in_srgb,var(--bg)_35%,transparent)_100%)]" />

      <div className="container-page relative z-10 pt-24 pb-16 md:pt-32 md:pb-24">
        <Reveal className="flex items-center justify-between gap-4 border-t border-[var(--text)] pt-3.5">
          <span className="text-eyebrow flex items-center gap-3 text-[var(--text)]">
            <span className="text-[var(--accent)]">(06)</span>
            Contact
          </span>
          <span className="text-eyebrow">Replies within a day</span>
        </Reveal>

        <Reveal delay={0.08}>
          <h2 className="text-hero mt-8 max-w-[14ch]">
            Let's build something <span className="font-serif-italic tracking-[-0.02em] text-[var(--accent)]">together.</span>
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-10 md:grid-cols-12 md:items-end">
          <Reveal delay={0.14} className="md:col-span-5">
            <p className="max-w-[44ch] text-[15px] leading-relaxed text-[var(--text-muted)]">
              Open to internships, full-time roles and interesting collaborations. The fastest way to reach me is email.
            </p>
          </Reveal>

          <Reveal delay={0.2} className="md:col-span-7 md:justify-self-end">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={contactLinks[0].href}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-3 text-lg font-medium tracking-tight md:text-xl"
              >
                <span className="link-underline">{personalInfo.email}</span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white transition-transform duration-300 group-hover:rotate-45">
                  <FiArrowUpRight size={15} />
                </span>
              </a>
              <button type="button" onClick={copyEmail} className="btn btn-ghost" aria-live="polite">
                {copied ? <FiCheck className="text-emerald-500" /> : <FiCopy />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.26}>
          <ul className="mt-16 grid border-t border-hairline sm:grid-cols-3">
            {contactLinks.map((link, i) => {
              const Icon = link.icon
              return (
                <li key={link.label} className={i > 0 ? 'border-hairline max-sm:border-t sm:border-l' : ''}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className={`group flex h-full items-center justify-between gap-4 py-5 transition-colors ${i > 0 ? 'sm:pl-5' : ''} sm:pr-5`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon size={16} className="text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent)]" />
                      <span>
                        <span className="block text-[13px] font-medium">{link.label}</span>
                        <span className="block font-mono text-xs text-[var(--text-muted)]">{link.value}</span>
                      </span>
                    </span>
                    <FiArrowUpRight className="text-[var(--text-subtle)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                  </a>
                </li>
              )
            })}
          </ul>
        </Reveal>
      </div>

      {/* Sign-off */}
      <div className="container-page relative z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-hairline py-6 font-mono text-[11px] text-[var(--text-muted)]">
        <span>
          © {new Date().getFullYear()} {personalInfo.name}
        </span>
        <span className="hidden sm:inline">Designed &amp; built in Davao City</span>
        <a href="#home" className="link-underline hover:text-[var(--text)]">
          Back to top ↑
        </a>
      </div>
    </section>
  )
}
