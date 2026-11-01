import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { motion as Motion } from 'framer-motion'
import { FiArrowDownRight, FiArrowRight } from 'react-icons/fi'
import { personalInfo } from '../../data/portfolioData'
import { PRIMARY_EASE_CURVE } from '../../config/motion'
import { useInView } from '../../hooks/useInView'
import WebGLBoundary from '../three/WebGLBoundary'

const DotField = lazy(() => import('../three/DotField'))

interface HeroProps {
  theme: 'dark' | 'light'
}

function useManilaTime() {
  const format = () =>
    new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit' })
  const [time, setTime] = useState(format)
  useEffect(() => {
    const id = setInterval(() => setTime(format()), 30_000)
    return () => clearInterval(id)
  }, [])
  return time
}

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: PRIMARY_EASE_CURVE },
})

function MaskLine({ children, delay }: { children: ReactNode; delay: number }) {
  return (
    <span className="line-mask">
      <Motion.span
        className="block"
        initial={{ y: '105%' }}
        animate={{ y: 0 }}
        transition={{ duration: 1.1, delay, ease: PRIMARY_EASE_CURVE }}
      >
        {children}
      </Motion.span>
    </span>
  )
}

export default function Hero({ theme }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const inView = useInView(sectionRef, '0px')
  const time = useManilaTime()

  const meta = [
    { k: 'Based in', v: <>Davao City, PH <span className="font-mono text-[var(--text-muted)]">· {time}</span></> },
    { k: 'Currently', v: <>BS Computer Science · Ateneo de Davao University</> },
    { k: 'Focus', v: <>Full-stack · Applied AI · Real-time graphics</> },
  ]

  return (
    <section ref={sectionRef} id="home" className="relative flex min-h-[100svh] flex-col overflow-hidden">
      {/* Interactive dot-matrix terrain */}
      <div className="absolute inset-0">
        <WebGLBoundary>
          <Suspense fallback={null}>
            <DotField theme={theme} active={inView} preset="hero" />
          </Suspense>
        </WebGLBoundary>
      </div>

      {/* Legibility washes */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[55%] bg-[linear-gradient(180deg,var(--bg)_20%,color-mix(in_srgb,var(--bg)_50%,transparent)_60%,transparent)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[var(--bg)] to-transparent" />

      <div className="container-page relative z-10 pt-28 md:pt-32">
        <Motion.div {...fadeUp(0.05)} className="flex items-center justify-between gap-4 text-eyebrow">
          <span className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            {personalInfo.status}
          </span>
          <span className="hidden sm:inline">Portfolio · ©{new Date().getFullYear()}</span>
        </Motion.div>

        <h1 className="text-hero mt-8 md:mt-10" aria-label={personalInfo.name}>
          <MaskLine delay={0.15}>Ivan Louie</MaskLine>
          <MaskLine delay={0.27}>
            Malicsi<span className="text-[var(--accent)]">.</span>
          </MaskLine>
        </h1>

        <div className="mt-8 grid gap-7 md:mt-10 md:grid-cols-12 md:items-end">
          <Motion.p {...fadeUp(0.5)} className="max-w-[44ch] text-[15px] leading-relaxed text-[var(--text-muted)] md:col-span-6 md:text-base">
            Full-stack developer building software that{' '}
            <span className="font-serif-italic text-[1.1em] text-[var(--accent)]">feels</span> effortless — robust
            backends, reactive interfaces and practical AI.
          </Motion.p>
          <Motion.div {...fadeUp(0.6)} className="flex flex-wrap items-center gap-3 md:col-span-6 md:justify-end">
            <a href="#projects" className="btn btn-primary group">
              View selected work
              <FiArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </a>
            <a href="#contact" className="btn btn-ghost">
              Get in touch
            </a>
          </Motion.div>
        </div>
      </div>

      <Motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.9 }}
        className="container-page relative z-10 mt-auto pt-16 pb-6"
      >
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-hairline pt-4 text-[13px] md:grid-cols-4">
          {meta.map((m) => (
            <div key={m.k} className="max-md:last:col-span-2">
              <dt className="text-eyebrow mb-1">{m.k}</dt>
              <dd>{m.v}</dd>
            </div>
          ))}
          <div className="hidden items-end justify-end md:flex">
            <a href="#about" className="group flex items-center gap-2 text-eyebrow hover:text-[var(--text)]">
              <span className="hidden lg:inline text-[var(--text-subtle)]">Click the field ·</span> Scroll
              <FiArrowDownRight className="transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>
          </div>
        </dl>
      </Motion.div>
    </section>
  )
}
