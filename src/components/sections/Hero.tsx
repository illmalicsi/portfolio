import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion as Motion } from 'framer-motion'
import { FiArrowDown, FiArrowRight } from 'react-icons/fi'
import { personalInfo } from '../../data/portfolioData'
import { PRIMARY_EASE_CURVE } from '../../config/motion'
import { useInView } from '../../hooks/useInView'
import WebGLBoundary from '../three/WebGLBoundary'

const HeroScene = lazy(() => import('../three/HeroScene'))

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
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay, ease: PRIMARY_EASE_CURVE },
})

export default function Hero({ theme }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const inView = useInView(sectionRef, '0px')
  const time = useManilaTime()

  return (
    <section ref={sectionRef} id="home" className="relative flex min-h-[100svh] flex-col overflow-hidden">
      {/* WebGL layer */}
      <div className="absolute inset-0">
        <WebGLBoundary>
          <Suspense fallback={null}>
            <HeroScene theme={theme} active={inView} />
          </Suspense>
        </WebGLBoundary>
      </div>

      {/* Legibility wash behind the copy */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,var(--bg)_0%,color-mix(in_srgb,var(--bg)_70%,transparent)_38%,transparent_70%)] max-md:bg-[linear-gradient(0deg,var(--bg)_8%,color-mix(in_srgb,var(--bg)_60%,transparent)_55%,transparent_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--bg)] to-transparent" />

      <div className="container-page relative z-10 flex flex-1 flex-col justify-end pb-10 pt-28 md:justify-center md:pb-0">
        <Motion.div {...fadeUp(0.1)} className="mb-7 flex items-center gap-2.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span className="text-eyebrow">{personalInfo.status}</span>
        </Motion.div>

        <h1 className="text-display max-w-[16ch]">
          <Motion.span {...fadeUp(0.2)} className="block">
            Engineering
          </Motion.span>
          <Motion.span {...fadeUp(0.3)} className="block">
            software that{' '}
            <span className="font-serif-italic text-[var(--accent)]">feels</span>
          </Motion.span>
          <Motion.span {...fadeUp(0.4)} className="block">
            effortless.
          </Motion.span>
        </h1>

        <Motion.p
          {...fadeUp(0.55)}
          className="mt-6 max-w-[48ch] text-[15px] leading-relaxed text-[var(--text-muted)]"
        >
          I'm {personalInfo.nickname}, a full-stack developer and Computer Science senior at {personalInfo.institution},
          building at the intersection of robust backends, reactive interfaces, and practical AI.
        </Motion.p>

        <Motion.div {...fadeUp(0.65)} className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#projects" className="btn btn-primary group">
            View selected work
            <FiArrowRight className="transition-transform group-hover:translate-x-0.5" />
          </a>
          <a href="#contact" className="btn btn-ghost">
            Get in touch
          </a>
        </Motion.div>
      </div>

      <Motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.9 }}
        className="container-page relative z-10 mt-12 hidden items-end justify-between pb-8 md:flex"
      >
        <dl className="flex gap-12 text-[13px]">
          <div>
            <dt className="text-eyebrow mb-1.5">Based in</dt>
            <dd>
              {personalInfo.location} · <span className="font-mono text-[var(--text-muted)]">{time}</span>
            </dd>
          </div>
          <div>
            <dt className="text-eyebrow mb-1.5">Focus</dt>
            <dd>Full-stack · AI · Real-time graphics</dd>
          </div>
        </dl>
        <a href="#about" className="flex items-center gap-2 text-eyebrow hover:text-[var(--text)]">
          Scroll <FiArrowDown className="animate-bounce" />
        </a>
      </Motion.div>
    </section>
  )
}
