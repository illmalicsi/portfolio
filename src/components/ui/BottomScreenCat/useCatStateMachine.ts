import { useEffect, useRef, useState } from 'react'
import { CAT, type CatState, type RestState } from './catConfig'
import { soundFx } from '../../../utils/sound'
import { prefersReducedMotion } from '../../../config/motion'

type Gait = 'walk' | 'trot'

const rand = (min: number, max: number) => min + Math.random() * (max - min)

function pick<T>(options: [T, number][]): T {
  let roll = Math.random() * options.reduce((sum, [, weight]) => sum + weight, 0)
  for (const [value, weight] of options) {
    roll -= weight
    if (roll <= 0) return value
  }
  return options[options.length - 1][0]
}

/**
 * Drives the cat. Position, physics and timers live in plain objects inside one
 * effect and are written straight to the DOM each frame; React state only
 * changes when the pose, gait, facing or an overlay changes.
 */
export function useCatStateMachine() {
  const containerRef = useRef<HTMLDivElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const eyesRef = useRef<SVGGElement>(null)
  const engine = useRef<{ pet: () => void; unpet: () => void; poke: () => void } | null>(null)

  const [state, setState] = useState<CatState>('idle')
  const [gait, setGait] = useState<Gait>('walk')
  const [facing, setFacing] = useState<1 | -1>(1)
  const [petted, setPetted] = useState(false)
  const [meowing, setMeowing] = useState(false)
  const [reduced, setReduced] = useState(prefersReducedMotion)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (reduced) {
      if (wrapperRef.current) wrapperRef.current.style.transform = `translate3d(${CAT.edge}px, 0, 0)`
      if (bodyRef.current) bodyRef.current.style.transform = ''
      return
    }

    const c = {
      x: CAT.edge + 40,
      y: 0,
      vy: 0,
      facing: 1 as 1 | -1,
      state: 'idle' as CatState,
      timer: 0,
      duration: 1.4,
      target: 0,
      speed: CAT.walkSpeed,
      rest: 0,
      hovered: false,
      squash: 0,
      curious: 0,
      first: true,
      eyeX: 0,
      eyeY: 0,
    }
    const pointer = { x: -1e4, y: -1e4 }
    let raf = 0
    let last = performance.now()
    let meowTimer = 0

    const bounds = () => ({ min: CAT.edge, max: Math.max(CAT.edge, window.innerWidth - CAT.width - CAT.edge) })

    const face = (dir: 1 | -1) => {
      if (dir === c.facing) return
      c.facing = dir
      setFacing(dir)
    }

    const go = (next: CatState, targetX?: number) => {
      c.state = next
      c.timer = 0

      if (next === 'walking') {
        const { min, max } = bounds()
        let target: number
        if (targetX !== undefined) {
          target = Math.min(max, Math.max(min, targetX))
        } else {
          // Head for the side with more room so the cat actually crosses the screen
          const roomRight = max - c.x
          const roomLeft = c.x - min
          const minDist = Math.max(120, (max - min) * CAT.minWalkShare)
          let dir: 1 | -1 = roomRight >= roomLeft ? 1 : -1
          if (Math.random() < 0.2 && Math.min(roomRight, roomLeft) >= minDist) dir = dir === 1 ? -1 : 1
          const room = dir === 1 ? roomRight : roomLeft
          const dist = Math.random() < 0.4 ? room : rand(Math.min(minDist, room), room)
          target = c.x + dir * dist
        }
        if (Math.abs(target - c.x) < 8) {
          go('idle')
          return
        }
        const curious = targetX !== undefined
        const trot = !curious && Math.random() < CAT.trotChance
        c.target = target
        c.speed = curious ? CAT.curiousSpeed : trot ? CAT.trotSpeed : CAT.walkSpeed
        c.rest = 0
        setGait(curious || trot ? 'trot' : 'walk')
        face(target > c.x ? 1 : -1)
      } else if (next === 'jumping') {
        c.vy = CAT.jumpVelocity
      } else {
        const [lo, hi] = CAT.durations[next as RestState]
        c.duration = rand(lo, hi)
      }
      setState(next)
    }

    const afterWalk = (): CatState =>
      pick<CatState>([
        ['idle', 3],
        ['sitting', 4],
        ['grooming', 1.5],
        ['loafing', 1.5],
      ])

    const afterRest = (from: CatState): CatState => {
      if (from === 'sleeping') return 'stretching'
      if (from === 'stretching') return 'walking'
      if (c.first) {
        c.first = false
        return 'walking'
      }
      if (c.rest >= CAT.sleepAfterRestSec && Math.random() < 0.55) return 'sleeping'
      if (Math.random() < CAT.walkChance) return 'walking'
      const options: [CatState, number][] = [
        ['sitting', 4],
        ['loafing', 3],
        ['grooming', 1.5],
        ['idle', 1.5],
      ]
      return pick(options.filter(([s]) => s !== from))
    }

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      if (c.curious > 0) c.curious -= dt

      const { min, max } = bounds()

      if (c.state === 'walking') {
        c.target = Math.min(max, Math.max(min, c.target))
        const remaining = Math.abs(c.target - c.x)
        const dir = Math.sign(c.target - c.x)
        c.timer += dt
        // Ease in over the first moments, ease out over the last few px
        const ease = Math.max(0.2, Math.min(1, c.timer / 0.45, remaining / 36))
        const step = Math.min(remaining, c.speed * ease * dt)
        c.x += dir * step
        if (remaining - step <= 0.5) {
          c.x = c.target
          go(afterWalk())
        }
      } else if (c.state === 'jumping') {
        c.vy += CAT.gravity * dt
        c.y += c.vy * dt
        if (c.y >= 0) {
          c.y = 0
          c.vy = 0
          c.squash = 1
          go(c.hovered ? 'sitting' : 'idle')
        }
      } else {
        c.timer += dt
        if (c.state !== 'sleeping') c.rest += dt
        if (!c.hovered && c.timer >= c.duration) go(afterRest(c.state))
      }

      c.x = Math.min(max, Math.max(min, c.x))
      c.squash = Math.max(0, c.squash - dt / 0.22)

      if (wrapperRef.current) wrapperRef.current.style.transform = `translate3d(${Math.round(c.x)}px, 0, 0)`
      if (overlayRef.current) overlayRef.current.style.transform = `translate3d(0, ${Math.round(c.y)}px, 0)`
      if (bodyRef.current) {
        let sx = 1
        let sy = 1
        if (c.state === 'jumping') {
          sx = 0.94
          sy = 1.06
        } else if (c.squash > 0) {
          const k = c.squash * c.squash
          sx = 1 + 0.14 * k
          sy = 1 - 0.14 * k
        }
        bodyRef.current.style.transform = `translate3d(0, ${Math.round(c.y)}px, 0) scale(${(sx * c.facing).toFixed(3)}, ${sy.toFixed(3)})`
      }

      // Eyes follow the pointer (mirrored when the cat faces left)
      if (eyesRef.current) {
        const hx = c.x + CAT.width * (c.facing === 1 ? 0.75 : 0.25)
        const hy = window.innerHeight - CAT.height * 0.55 + c.y
        const dx = pointer.x - hx
        const dy = pointer.y - hy
        const near = Math.hypot(dx, dy) < 480
        const tx = near ? Math.max(-1, Math.min(1, dx / 160)) * 1.3 * c.facing : 0
        const ty = near ? Math.max(-1, Math.min(1, dy / 160)) : 0
        const k = Math.min(1, dt * 10)
        c.eyeX += (tx - c.eyeX) * k
        c.eyeY += (ty - c.eyeY) * k
        eyesRef.current.style.transform = `translate(${c.eyeX.toFixed(2)}px, ${c.eyeY.toFixed(2)}px)`
      }

      raf = requestAnimationFrame(tick)
    }

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      if (e.pointerType !== 'mouse') return

      const dist = Math.hypot(e.clientX - (c.x + CAT.width / 2), e.clientY - (window.innerHeight - CAT.height / 2))
      if (c.state === 'sleeping') {
        if (dist < CAT.wakeDistance) go('stretching')
        return
      }
      if (c.hovered || c.state === 'jumping' || c.state === 'stretching' || c.curious > 0) return

      // Curious: the cursor near the bottom of the screen draws the cat over
      if (e.clientY > window.innerHeight - CAT.curiousZone) {
        const targetX = e.clientX - CAT.width / 2
        if (Math.abs(targetX - c.x) > 80) {
          c.curious = CAT.curiousCooldownSec
          go('walking', targetX)
        }
      }
    }

    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }

    engine.current = {
      pet: () => {
        c.hovered = true
        setPetted(true)
        if (c.state !== 'jumping') go('sitting')
      },
      unpet: () => {
        c.hovered = false
        setPetted(false)
        c.timer = 0
        c.duration = 1.4
      },
      poke: () => {
        soundFx.playClick()
        go('jumping')
        setMeowing(true)
        window.clearTimeout(meowTimer)
        meowTimer = window.setTimeout(() => setMeowing(false), CAT.meowMs)
      },
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(meowTimer)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('visibilitychange', onVisibility)
      engine.current = null
    }
  }, [reduced])

  return {
    containerRef,
    wrapperRef,
    bodyRef,
    overlayRef,
    eyesRef,
    state: reduced ? ('sitting' as CatState) : state,
    gait,
    facing: reduced ? (1 as const) : facing,
    petted,
    meowing,
    reduced,
    onPointerEnter: () => engine.current?.pet(),
    onPointerLeave: () => engine.current?.unpet(),
    onClick: () => engine.current?.poke(),
  }
}
