import React from 'react'
import { CatState } from './catConfig'
import styles from './CatSvg.module.css'

export interface CatSvgProps {
  headRef?: React.RefObject<SVGGElement | null>
  state: CatState
  isReducedMotion?: boolean
  isPerkedUp?: boolean
  isHovered?: boolean
  showGround?: boolean
  className?: string
}

type EyeMood = 'open' | 'happy' | 'closed'

/**
 * Chibi cat face drawn around (0, 0): oversized round head, shiny eyes,
 * rosy cheeks, pink nose, "ω" mouth, whiskers, tabby forehead stripes,
 * accent collar and a little golden bell.
 */
function CatFace({ mood, blinkClass = '', earTwitchClass = '' }: { mood: EyeMood; blinkClass?: string; earTwitchClass?: string }) {
  return (
    <>
      {/* Ears (behind the head) */}
      <g className={styles.earLeft}>
        <path d="M -10.5 -2 L -8.8 -13 Q -8.2 -14.8 -6.6 -13.6 L -1.5 -8.5 Z" className={styles.fur} />
        <path d="M -8.4 -5 L -7.6 -11 L -4.2 -8.2 Z" className={styles.earInner} />
      </g>
      <g className={`${styles.earRight} ${earTwitchClass}`}>
        <path d="M 10.5 -2 L 8.8 -13 Q 8.2 -14.8 6.6 -13.6 L 1.5 -8.5 Z" className={styles.fur} />
        <path d="M 8.4 -5 L 7.6 -11 L 4.2 -8.2 Z" className={styles.earInner} />
      </g>

      {/* Chubby head */}
      <path d="M -11.5 1.5 C -11.5 -6.5 -6.5 -10 0 -10 C 6.5 -10 11.5 -6.5 11.5 1.5 C 11.5 7 6.5 9.5 0 9.5 C -6.5 9.5 -11.5 7 -11.5 1.5 Z" className={styles.fur} />

      {/* Tabby forehead stripes */}
      <path d="M -2.6 -9.4 L -2.1 -6.8 M 0 -9.9 L 0 -6.6 M 2.6 -9.4 L 2.1 -6.8" className={styles.stripe} />

      {/* Rosy cheeks */}
      <ellipse cx="-7.4" cy="4" rx="2.2" ry="1.2" className={styles.blush} />
      <ellipse cx="7.4" cy="4" rx="2.2" ry="1.2" className={styles.blush} />

      {/* Eyes */}
      {mood === 'open' && (
        <g className={blinkClass}>
          <ellipse cx="-4.6" cy="0.6" rx="2" ry="2.5" className={styles.eye} />
          <ellipse cx="4.6" cy="0.6" rx="2" ry="2.5" className={styles.eye} />
          <circle cx="-3.9" cy="-0.4" r="0.85" className={styles.shine} />
          <circle cx="5.3" cy="-0.4" r="0.85" className={styles.shine} />
          <circle cx="-5.2" cy="1.7" r="0.4" className={styles.shine} />
          <circle cx="4" cy="1.7" r="0.4" className={styles.shine} />
        </g>
      )}
      {mood === 'happy' && (
        <path d="M -6.8 1.4 Q -4.6 -1.6 -2.4 1.4 M 2.4 1.4 Q 4.6 -1.6 6.8 1.4" className={styles.line} fill="none" />
      )}
      {mood === 'closed' && (
        <path d="M -6.8 0.6 Q -4.6 2.8 -2.4 0.6 M 2.4 0.6 Q 4.6 2.8 6.8 0.6" className={styles.line} fill="none" />
      )}

      {/* Nose + ω mouth */}
      <path d="M -1.1 2.9 L 1.1 2.9 L 0 4 Z" className={styles.nose} />
      <path d="M -2.1 4.7 Q -1.05 6 0 4.7 Q 1.05 6 2.1 4.7" className={styles.line} fill="none" />

      {/* Whiskers */}
      <path d="M -10.2 3 L -14 2.2 M -10.2 4.6 L -14 5 M 10.2 3 L 14 2.2 M 10.2 4.6 L 14 5" className={styles.whisker} />

      {/* Collar & bell */}
      <path d="M -6.5 8.6 Q 0 11.6 6.5 8.6" className={styles.collar} />
      <circle cx="0" cy="10.8" r="1.7" className={styles.bell} />
      <path d="M -0.9 10.6 L 0.9 10.6" className={styles.bellSlit} />
    </>
  )
}

/** Little heart that floats up while the cat is being petted. */
function PetHeart({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        className={styles.heart}
        d="M 0 2.6 C -4 -0.4 -4 -4.6 -1.3 -4.6 C 0 -4.6 0 -3.4 0 -3.4 C 0 -3.4 0 -4.6 1.3 -4.6 C 4 -4.6 4 -0.4 0 2.6 Z"
      />
    </g>
  )
}

/** Round "toe bean" paw. */
function Paw({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx="3" ry="2" className={styles.fur} />
      <circle cx={cx - 1} cy={cy - 0.2} r="0.45" className={styles.bean} />
      <circle cx={cx + 1} cy={cy - 0.2} r="0.45" className={styles.bean} />
    </g>
  )
}

export default function CatSvg({
  headRef,
  state,
  isReducedMotion = false,
  isPerkedUp = false,
  isHovered = false,
  showGround = false,
  className = '',
}: CatSvgProps) {
  const isWalking = state === 'walking' && !isReducedMotion
  const isLoafing = state === 'loafing'
  const isSleeping = state === 'sleeping' && !isReducedMotion
  const isSitting = state === 'sitting' || state === 'grooming'
  const isGrooming = state === 'grooming' && !isReducedMotion
  const isJumping = state === 'jumping'

  const motionClass = isReducedMotion ? styles.reducedMotion : ''
  const perkedClass = isPerkedUp ? styles.perkedUp : ''

  const tailClass = isWalking ? styles.tailWalking : isSleeping ? styles.tailSleeping : isReducedMotion ? '' : styles.tailFlick

  const bodyClass = isLoafing
    ? !isReducedMotion ? styles.bodyLoafing : ''
    : isSleeping
    ? !isReducedMotion ? styles.bodySleeping : ''
    : isWalking
    ? styles.bodyWalking
    : ''

  const earTwitchClass = !isReducedMotion && !isSleeping ? styles.earTwitch : ''
  const blinkClass = !isReducedMotion && !isSleeping && !isJumping ? styles.catEyesBlinking : ''

  const groundElements = showGround ? (
    <g className={styles.groundGroup}>
      <line x1="6" y1="44" x2="58" y2="44" className={styles.groundLine} />
      <ellipse cx="32" cy="44" rx="16" ry="1.2" className={`${styles.groundShadow} ${isJumping ? styles.groundShadowJumping : ''}`} />
    </g>
  ) : null

  const svgProps = {
    width: 64,
    height: 48,
    viewBox: '0 0 64 48',
    'aria-hidden': true,
  } as const

  // ── Sleeping: curled-up donut with tail wrapped around ──
  if (isSleeping) {
    return (
      <svg {...svgProps} className={`${styles.svgCat} ${motionClass} ${className}`}>
        {groundElements}
        <g className={`${styles.bodyGroup} ${bodyClass}`}>
          <path d="M 12 43.5 C 7.5 43.5 7.5 33 14 28 C 20 23.5 40 23 48 27.5 C 55 31.5 55 43.5 49 43.5 Z" className={styles.fur} />
          <path d="M 36 24.6 Q 43 24.6 48.5 28.2 Q 45 31.5 39 30.5 Q 35.5 29 36 24.6 Z" className={styles.patch} />
          <g className={styles.tailGroup}>
            <path d="M 28 43.4 C 40 43.6 50.5 42 51.6 36.2 C 52 33.8 49 33.2 48.4 35.6 C 47.6 38.4 40 39.6 28 39.8 Z" className={styles.fur} />
            <path d="M 51.6 36.2 C 52 33.8 49 33.2 48.4 35.6 C 49.3 36.4 50.6 36.6 51.6 36.2 Z" className={styles.patch} />
          </g>
        </g>
        <g ref={headRef} className={styles.headGroup}>
          <g transform="translate(23 32) rotate(-10) scale(0.85)">
            <CatFace mood="closed" />
          </g>
        </g>
      </svg>
    )
  }

  // ── Loafing: paws tucked, front-facing, breathing ──
  if (isLoafing) {
    return (
      <svg {...svgProps} className={`${styles.svgCat} ${motionClass} ${perkedClass} ${className}`}>
        {groundElements}
        <g className={`${styles.bodyGroup} ${bodyClass}`}>
          <g className={`${styles.tailGroup} ${styles.tailGroupLeft}`}>
            <path d="M 14 43.4 C 8 43.4 6 38.5 9.4 37.2 C 11 36.7 11.8 38.4 11.2 39.6 C 10.7 40.8 12.2 41.4 15.5 41.4 Z" className={styles.fur} />
            <path d="M 9.4 37.2 C 11 36.7 11.8 38.4 11.2 39.6 C 10.2 39.4 9.5 38.4 9.4 37.2 Z" className={styles.patch} />
          </g>
          <path d="M 14 43.5 C 10.5 43.5 10 36 12.5 31.5 C 15.5 26 22.5 24.5 32 24.5 C 41.5 24.5 48.5 26 51.5 31.5 C 54 36 53.5 43.5 50 43.5 Z" className={styles.fur} />
          <path d="M 41 25.6 Q 48 26.6 50.8 31 Q 46.5 33 43 31.5 Q 40.5 29.5 41 25.6 Z" className={styles.patch} />
          <Paw cx={27} cy={43} />
          <Paw cx={37} cy={43} />
        </g>
        <g ref={headRef} className={styles.headGroup}>
          <g transform="translate(32 21)">
            <CatFace mood={isHovered ? 'happy' : 'open'} blinkClass={blinkClass} earTwitchClass={earTwitchClass} />
          </g>
        </g>
        {isHovered && <PetHeart x={45} y={8} />}
      </svg>
    )
  }

  // ── Sitting & grooming ──
  if (isSitting) {
    const happy = isHovered || isGrooming
    return (
      <svg {...svgProps} className={`${styles.svgCat} ${motionClass} ${perkedClass} ${className}`}>
        {groundElements}
        <g className={`${styles.tailGroup} ${styles.tailGroupLeft} ${tailClass}`}>
          <path d="M 22 43.4 C 13.5 43.8 10.5 39.4 12.6 35.6 C 14 33.4 16.8 34.6 15.8 36.8 C 15 38.6 17 40.4 22 40.4 Z" className={styles.fur} />
          <path d="M 12.6 35.6 C 14 33.4 16.8 34.6 15.8 36.8 C 14.6 36.9 13.3 36.5 12.6 35.6 Z" className={styles.patch} />
        </g>
        <g className={styles.bodyGroup}>
          <path d="M 22 43.5 C 17.5 43.5 16.5 37 18.6 31 C 20.6 25.5 25 23 30 23 C 35 23 39.4 25.5 41.4 31 C 43.5 37 42.5 43.5 38 43.5 Z" className={styles.fur} />
          <ellipse cx="30" cy="35.5" rx="5.5" ry="6" className={styles.belly} />
        </g>
        <g ref={headRef} className={styles.headGroup}>
          <g transform="translate(30 16)">
            <CatFace mood={happy ? 'happy' : 'open'} blinkClass={blinkClass} earTwitchClass={earTwitchClass} />
          </g>
        </g>
        <g className={styles.pawsGroup}>
          <Paw cx={26.5} cy={42.6} />
          {isGrooming ? (
            <g className={styles.groomPaw}>
              <path d="M 31.4 35.5 C 31.2 32.5 31.6 30 32.2 28.8 C 33 27.4 35.6 27.4 35.8 29.2 C 36 31.2 35.6 33.6 35.2 35.5 Z" className={styles.fur} />
              <ellipse cx="34" cy="28.4" rx="2.5" ry="2" className={styles.fur} />
              <circle cx="33.2" cy="28.2" r="0.45" className={styles.bean} />
              <circle cx="34.8" cy="28.2" r="0.45" className={styles.bean} />
            </g>
          ) : (
            <Paw cx={33.5} cy={42.6} />
          )}
        </g>
        {isHovered && <PetHeart x={44} y={3} />}
      </svg>
    )
  }

  // ── Walking, idle & jumping (side body, front-facing chibi head) ──
  const legBack = 'M 0 0 L 0 7.4 Q 0 9.4 2.1 9.4 Q 4.2 9.4 4.2 7.4 L 4.2 0 Z'
  const jumpTilt = isJumping

  return (
    <svg {...svgProps} className={`${styles.svgCat} ${motionClass} ${perkedClass} ${className}`}>
      {groundElements}

      {/* Far legs (slightly shaded for depth) */}
      <g>
        <g transform={`translate(22.5 34) ${jumpTilt ? 'rotate(35 2 0)' : ''}`}>
          <g className={isWalking ? styles.legWalkingB : ''}>
            <path d={legBack} className={styles.furShade} />
          </g>
        </g>
        <g transform={`translate(40.5 34) ${jumpTilt ? 'rotate(-35 2 0)' : ''}`}>
          <g className={isWalking ? styles.legWalkingA : ''}>
            <path d={legBack} className={styles.furShade} />
          </g>
        </g>
      </g>

      {/* Fluffy tail with ginger tip */}
      <g className={`${styles.tailGroup} ${tailClass}`}>
        <path d="M 18 29 C 11.5 28 8.5 22.5 10 16.8 C 10.8 14 14.2 14.2 14.2 17 C 14 20.8 15.6 23.8 19 25.4 Z" className={styles.fur} />
        <path d="M 10 16.8 C 10.8 14 14.2 14.2 14.2 17 C 13 17.8 11.2 17.8 10 16.8 Z" className={styles.patch} />
      </g>

      {/* Round little body */}
      <g className={`${styles.bodyGroup} ${bodyClass}`}>
        <path d="M 16.5 30.5 C 16.5 24 22 21.5 29 21.5 L 40 21.5 C 46.5 21.5 50 25 50 30.5 C 50 36 46.5 39.5 40 39.5 L 26 39.5 C 20 39.5 16.5 36.5 16.5 30.5 Z" className={styles.fur} />
        <path d="M 21 24.2 Q 27 21.4 33.5 22 Q 32 26.4 26.2 26.8 Q 22.4 26.6 21 24.2 Z" className={styles.patch} />
        <path d="M 24 22.6 L 25 25.6 M 28 22 L 28.6 25.8" className={styles.stripe} />
      </g>

      {/* Near legs */}
      <g>
        <g transform={`translate(19.5 34) ${jumpTilt ? 'rotate(35 2 0)' : ''}`}>
          <g className={isWalking ? styles.legWalkingA : ''}>
            <path d={legBack} className={styles.fur} />
          </g>
        </g>
        <g transform={`translate(37.5 34) ${jumpTilt ? 'rotate(-35 2 0)' : ''}`}>
          <g className={isWalking ? styles.legWalkingB : ''}>
            <path d={legBack} className={styles.fur} />
          </g>
        </g>
      </g>

      {/* Head */}
      <g ref={headRef} className={styles.headGroup}>
        <g transform="translate(46 17.5)">
          <CatFace
            mood={isJumping || isHovered ? 'happy' : 'open'}
            blinkClass={blinkClass}
            earTwitchClass={earTwitchClass}
          />
        </g>
      </g>

      {isHovered && !isJumping && <PetHeart x={58} y={4} />}
    </svg>
  )
}
