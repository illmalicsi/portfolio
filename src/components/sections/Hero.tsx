import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion as Motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { FiActivity, FiArrowRight, FiBookOpen, FiBriefcase, FiCloud, FiGrid, FiMail, FiUser } from 'react-icons/fi'
import portraitImg from '../../assets/me-portrait.png'
import { personalInfo } from '../../data/portfolioData'
import { PRIMARY_EASE_CURVE, prefersReducedMotion } from '../../config/motion'
import { soundFx } from '../../utils/sound'

const TZ = 'Asia/Manila'
const dateFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric' })
const partsFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' })

function manilaParts() {
  const parts = partsFmt.formatToParts(new Date())
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  return { h: get('hour'), m: get('minute'), s: get('second') }
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24, filter: 'blur(10px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 1.1, delay, ease: PRIMARY_EASE_CURVE },
})

const DOCK = [
  { id: 'about', label: 'About', icon: FiUser },
  { id: 'projects', label: 'Work', icon: FiGrid },
  { id: 'experience', label: 'Experience', icon: FiBriefcase },
  { id: 'blog', label: 'Blog', icon: FiBookOpen },
  { id: 'contributions', label: 'Activity', icon: FiActivity },
  { id: 'contact', label: 'Contact', icon: FiMail },
]

/** The lock-screen date line, in Davao time. */
function DateLine() {
  const [text, setText] = useState(() => dateFmt.format(new Date()))
  useEffect(() => {
    const id = setInterval(() => setText(dateFmt.format(new Date())), 60_000)
    return () => clearInterval(id)
  }, [])
  return (
    <Motion.p {...rise(0.05)} className="lock-date">
      {text} &middot; Davao City
    </Motion.p>
  )
}

/** An analog clock widget face that keeps Davao time. The second hand ticks with a little overshoot. */
function ClockFace() {
  const [t, setT] = useState(() => {
    const p = manilaParts()
    return { ...p, sec: p.s * 6 }
  })

  useEffect(() => {
    const id = setInterval(() => {
      setT((prev) => {
        const next = manilaParts()
        const delta = (next.s - prev.s + 60) % 60
        return { ...next, sec: prev.sec + delta * 6 }
      })
    }, 1000)
    return () => clearInterval(id)
  }, [])

  const hourDeg = ((t.h % 12) + t.m / 60) * 30
  const minDeg = (t.m + t.s / 60) * 6
  const hand = (deg: number, extra?: string) => ({
    transform: `rotate(${deg}deg)`,
    transformOrigin: '50px 50px',
    transformBox: 'view-box' as const,
    transition: extra,
  })

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label={`Davao City time ${t.h}:${String(t.m).padStart(2, '0')}`}>
      <circle cx="50" cy="50" r="48" fill="var(--clock-face)" />
      {Array.from({ length: 60 }, (_, i) => (
        <line
          key={i}
          x1="50"
          y1="4.5"
          x2="50"
          y2={i % 5 === 0 ? 8 : 6.5}
          stroke="var(--clock-ink)"
          strokeOpacity={i % 5 === 0 ? 0.55 : 0.22}
          strokeWidth={i % 5 === 0 ? 1.1 : 0.7}
          transform={`rotate(${i * 6} 50 50)`}
        />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1
        const a = (n * 30 * Math.PI) / 180
        return (
          <text
            key={n}
            x={50 + 35 * Math.sin(a)}
            y={50 - 35 * Math.cos(a) + 3.6}
            textAnchor="middle"
            fontSize="10"
            fontWeight="600"
            fill="var(--clock-ink)"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            {n}
          </text>
        )
      })}
      <g style={hand(hourDeg)}>
        <line x1="50" y1="50" x2="50" y2="29" stroke="var(--clock-ink)" strokeWidth="4.4" strokeLinecap="round" />
      </g>
      <g style={hand(minDeg)}>
        <line x1="50" y1="50" x2="50" y2="15" stroke="var(--clock-ink)" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g style={hand(t.sec, 'transform 260ms cubic-bezier(0.4, 2.2, 0.3, 1)')}>
        <line x1="50" y1="59" x2="50" y2="11" stroke="#ff9500" strokeWidth="1.2" strokeLinecap="round" />
      </g>
      <circle cx="50" cy="50" r="3.2" fill="var(--clock-ink)" />
      <circle cx="50" cy="50" r="1.7" fill="#ff9500" />
    </svg>
  )
}

/**
 * The name is the signature: letters rise in one by one, then each letter
 * swells in weight as the cursor passes near it (variable font, no re-renders).
 */
function KineticName({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || reduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const letters = Array.from(el.querySelectorAll<HTMLElement>('[data-l]'))
    const BASE = 640
    const PEAK = 900
    const RADIUS = 260
    const weights = letters.map(() => BASE)
    let mx = -1e4
    let my = -1e4
    let raf = 0

    const tick = () => {
      let moving = false
      letters.forEach((letter, i) => {
        const r = letter.getBoundingClientRect()
        const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2))
        const f = Math.max(0, 1 - d / RADIUS)
        const goal = BASE + (PEAK - BASE) * f * f * (3 - 2 * f)
        weights[i] += (goal - weights[i]) * 0.16
        if (Math.abs(goal - weights[i]) > 0.5) moving = true
        letter.style.fontWeight = String(Math.round(weights[i]))
      })
      raf = moving ? requestAnimationFrame(tick) : 0
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onMove = (e: PointerEvent) => {
      mx = e.clientX
      my = e.clientY
      kick()
    }
    const onLeave = () => {
      mx = -1e4
      my = -1e4
      kick()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [reduced])

  let index = 0
  return (
    <h1 ref={ref} className="hero-name mt-3" aria-label={personalInfo.name}>
      {['Ivan Louie', 'Malicsi'].map((line, li) => (
        <span key={line} className="block whitespace-nowrap" aria-hidden>
          {[...line].map((ch, ci) => {
            const delay = 0.12 + li * 0.1 + index++ * 0.028
            return (
              <span key={ci} className="char-mask">
                <Motion.span
                  className="inline-block"
                  initial={reduced ? false : { y: '112%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1.1, delay, ease: PRIMARY_EASE_CURVE }}
                >
                  <span data-l className="inline-block">
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                </Motion.span>
              </span>
            )
          })}
          {li === 1 && (
            <Motion.span
              className="hero-dot"
              initial={reduced ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.95 }}
            />
          )}
        </span>
      ))}
    </h1>
  )
}

function Widget({ children, delay, className = '' }: { children: ReactNode; delay: number; className?: string }) {
  return (
    <Motion.div
      initial={{ opacity: 0, scale: 0.86, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 210, damping: 22, delay }}
      className={`liquid widget ${className}`}
    >
      {children}
    </Motion.div>
  )
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduced = prefersReducedMotion()

  // Content drifts up and fades as the page scrolls away
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -110])
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, reduced ? 1 : 0])

  // The wallpaper shifts against the pointer, like iOS parallax
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const wx = useSpring(px, { stiffness: 40, damping: 18 })
  const wy = useSpring(py, { stiffness: 40, damping: 18 })

  useEffect(() => {
    if (reduced) return
    const onMove = (e: PointerEvent) => {
      px.set((e.clientX / window.innerWidth - 0.5) * -28)
      py.set((e.clientY / window.innerHeight - 0.5) * -22)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [px, py, reduced])

  return (
    <section ref={ref} id="home" className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <Motion.div aria-hidden className="wallpaper" style={{ x: wx, y: wy }}>
        <span className="blob b1" />
        <span className="blob b2" />
        <span className="blob b3" />
        <span className="blob b4" />
      </Motion.div>

      <Motion.div style={{ y, opacity }} className="container-page relative z-10 flex flex-1 flex-col justify-center pt-24 pb-12 md:pt-28">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <DateLine />
            <KineticName reduced={reduced} />
            <Motion.p {...rise(0.7)} className="mt-6 max-w-[40ch] text-pretty text-lg leading-relaxed text-[var(--text-muted)] md:text-xl">
              Full-stack developer and <span className="font-semibold text-[var(--text)]">aspiring Cloud Architect</span>. I build 3D, tactile
              interfaces and applied AI that feel good to use.
            </Motion.p>

            <nav aria-label="Sections" className="dock liquid mt-9">
              {DOCK.map((d, i) => {
                const Icon = d.icon
                return (
                  <Motion.a
                    key={d.id}
                    href={`#${d.id}`}
                    className="dock-item"
                    onMouseEnter={() => soundFx.playHover()}
                    onClick={() => soundFx.playClick()}
                    initial={reduced ? false : { opacity: 0, y: 18, scale: 0.7 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.85 + i * 0.05 }}
                  >
                    <span className="dock-icon" aria-hidden>
                      <Icon />
                    </span>
                    <span className="dock-label">{d.label}</span>
                  </Motion.a>
                )
              })}
            </nav>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-5">
            <Widget delay={0.35} className="col-span-2">
              <div className="flex items-start gap-3.5">
                <img src={portraitImg} alt="" className="h-14 w-14 shrink-0 rounded-full object-cover object-top" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[1.05rem] font-semibold tracking-[-0.01em]">{personalInfo.name}</p>
                  <p className="truncate text-[0.9rem] text-[var(--text-muted)]">Full-stack developer</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--fill)] px-2.5 py-1 text-[0.75rem] font-semibold">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--verdigris)] opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--verdigris)]" />
                  </span>
                  Available
                </span>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <a href="#projects" className="btn btn-primary group h-10 px-4" onClick={() => soundFx.playClick()}>
                  View work
                  <FiArrowRight className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1" />
                </a>
                <a href="#contact" className="btn btn-ghost h-10 px-4" onClick={() => soundFx.playClick()}>
                  Get in touch
                </a>
              </div>
            </Widget>

            <Widget delay={0.45} className="flex flex-col items-center justify-between gap-2">
              <div className="aspect-square w-full max-w-[8.5rem]">
                <ClockFace />
              </div>
              <p className="text-[0.85rem] font-semibold">Davao City</p>
            </Widget>

            <Widget delay={0.55} className="flex flex-col justify-between">
              <span className="ios-tile h-10 w-10 rounded-[0.7rem]">
                <FiCloud />
              </span>
              <div className="mt-6">
                <p className="text-[0.85rem] text-[var(--text-muted)]">Aspiring</p>
                <p className="text-[1.25rem] font-bold leading-tight tracking-[-0.02em] sm:text-[1.4rem]">Cloud Architect</p>
              </div>
            </Widget>
          </div>
        </div>
      </Motion.div>
    </section>
  )
}



