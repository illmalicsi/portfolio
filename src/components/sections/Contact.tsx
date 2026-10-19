import { lazy, Suspense, useRef, useState } from 'react'
import { FiArrowUpRight, FiCheck, FiCopy } from 'react-icons/fi'
import { contactLinks, personalInfo } from '../../data/portfolioData'
import { useInView } from '../../hooks/useInView'
import { soundFx } from '../../utils/sound'
import Reveal from '../ui/Reveal'
import WebGLBoundary from '../three/WebGLBoundary'

const ShaderGradient = lazy(() => import('../three/ShaderGradient'))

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
              <ShaderGradient theme={theme} active={inView} />
            </Suspense>
          </WebGLBoundary>
        )}
      </div>

      <div className="container-page relative z-10 pt-24 pb-20 md:pt-32 md:pb-28">
        <Reveal>
          <span className="text-eyebrow">
            <span className="text-[var(--accent)]">06</span>
            <span className="mx-2 opacity-40">/</span>Contact
          </span>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="text-display mt-6 max-w-[14ch]">
            Let's build something <span className="font-serif-italic">together.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mt-5 max-w-[48ch] text-[15px] leading-relaxed text-[var(--text-muted)]">
            Open to internships, full-time roles and interesting collaborations. The fastest way to reach me is email —
            I usually reply within a day.
          </p>
        </Reveal>

        <Reveal delay={0.24} className="mt-8 flex flex-wrap items-center gap-3">
          <a href={contactLinks[0].href} target="_blank" rel="noreferrer" className="btn btn-primary group">
            {personalInfo.email}
            <FiArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
          <button type="button" onClick={copyEmail} className="btn btn-ghost" aria-live="polite">
            {copied ? <FiCheck className="text-emerald-500" /> : <FiCopy />}
            {copied ? 'Copied' : 'Copy email'}
          </button>
        </Reveal>

        <Reveal delay={0.3}>
          <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-hairline bg-[var(--hairline)] sm:grid-cols-3">
            {contactLinks.map((link) => {
              const Icon = link.icon
              return (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex h-full items-center justify-between gap-4 bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] p-4 backdrop-blur-md transition-colors hover:bg-[color-mix(in_srgb,var(--bg)_65%,transparent)]"
                  >
                    <span className="flex items-center gap-3">
                      <Icon size={16} className="text-[var(--text-muted)]" />
                      <span>
                        <span className="block text-[13px] font-medium">{link.label}</span>
                        <span className="block font-mono text-xs text-[var(--text-muted)]">{link.value}</span>
                      </span>
                    </span>
                    <FiArrowUpRight className="text-[var(--text-subtle)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--text)]" />
                  </a>
                </li>
              )
            })}
          </ul>
        </Reveal>
      </div>

      {/* Sign-off line, sitting on the gradient instead of a separate footer */}
      <div className="container-page relative z-10 flex items-center justify-between gap-4 pb-8 font-mono text-[11px] text-[var(--text-muted)]">
        <span>
          © {new Date().getFullYear()} {personalInfo.name}
        </span>
        <a href="#home" className="link-underline hover:text-[var(--text)]">
          Back to top ↑
        </a>
      </div>
    </section>
  )
}
