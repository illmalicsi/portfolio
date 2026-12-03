import type { RefObject } from 'react'
import { POSE_FOR_STATE, type CatState } from './catConfig'
import s from './CatSvg.module.css'

type Mood = 'open' | 'happy' | 'closed' | 'yawn'

export interface CatSvgProps {
  state: CatState
  gait?: 'walk' | 'trot'
  petted?: boolean
  reduced?: boolean
  eyesRef?: RefObject<SVGGElement | null>
  className?: string
}

/**
 * A grey tabby in the iOS emoji style: no outlines, soft gradients that are
 * lighter on top, a glossy sheen and gentle contact shadows. Drawn facing
 * right in a 120 x 90 box with the ground at y = 86; the parent flips it.
 */

const stop = (offset: string, color: string) => <stop offset={offset} style={{ stopColor: color }} />

function Defs() {
  return (
    <defs>
      <linearGradient id="icat-fur" x1="0" y1="0" x2="0" y2="1">
        {stop('0', 'var(--cat-fur-hi)')}
        {stop('0.55', 'var(--cat-fur)')}
        {stop('1', 'var(--cat-fur-lo)')}
      </linearGradient>
      <radialGradient id="icat-head" cx="0.4" cy="0.3" r="0.85">
        {stop('0', 'var(--cat-fur-top)')}
        {stop('0.6', 'var(--cat-fur)')}
        {stop('1', 'var(--cat-fur-lo)')}
      </radialGradient>
      <linearGradient id="icat-shade" x1="0" y1="0" x2="0" y2="1">
        {stop('0', 'var(--cat-shade-hi)')}
        {stop('1', 'var(--cat-shade-lo)')}
      </linearGradient>
      <linearGradient id="icat-cream" x1="0" y1="0" x2="0" y2="1">
        {stop('0', '#ffffff')}
        {stop('1', 'var(--cat-cream-lo)')}
      </linearGradient>
      <linearGradient id="icat-cream-shade" x1="0" y1="0" x2="0" y2="1">
        {stop('0', 'var(--cat-cream-lo)')}
        {stop('1', 'var(--cat-cream-dim)')}
      </linearGradient>
      <linearGradient id="icat-ear" x1="0" y1="0" x2="0" y2="1">
        {stop('0', '#ffc8d2')}
        {stop('1', '#ee93a6')}
      </linearGradient>
      <radialGradient id="icat-eye" cx="0.42" cy="0.32" r="0.75">
        {stop('0', '#54473f')}
        {stop('1', '#100c0b')}
      </radialGradient>
      <linearGradient id="icat-nose" x1="0" y1="0" x2="0" y2="1">
        {stop('0', '#ffb8c4')}
        {stop('1', '#e7768e')}
      </linearGradient>
      <linearGradient id="icat-collar" x1="0" y1="0" x2="1" y2="0">
        {stop('0', 'var(--cat-collar-hi)')}
        {stop('0.5', 'var(--cat-collar)')}
        {stop('1', 'var(--cat-collar-lo)')}
      </linearGradient>
      <radialGradient id="icat-tag" cx="0.35" cy="0.3" r="0.8">
        {stop('0', '#fff2bf')}
        {stop('0.5', '#f7c948')}
        {stop('1', '#d4941a')}
      </radialGradient>
      <radialGradient id="icat-sheen" cx="0.5" cy="0.5" r="0.5">
        {stop('0', 'rgba(255, 255, 255, 0.75)')}
        {stop('1', 'rgba(255, 255, 255, 0)')}
      </radialGradient>
      <radialGradient id="icat-ao" cx="0.5" cy="0.5" r="0.5">
        {stop('0', 'rgba(45, 30, 25, 0.32)')}
        {stop('1', 'rgba(45, 30, 25, 0)')}
      </radialGradient>
      <radialGradient id="icat-blush" cx="0.5" cy="0.5" r="0.5">
        {stop('0', 'rgba(255, 140, 165, 0.75)')}
        {stop('1', 'rgba(255, 140, 165, 0)')}
      </radialGradient>
    </defs>
  )
}

/** Front-facing head, drawn around (0, 0), about 31 x 25 units plus ears. */
function Head({ mood, eyesRef, collar = true }: { mood: Mood; eyesRef?: RefObject<SVGGElement | null>; collar?: boolean }) {
  return (
    <g>
      <g className={s.earL}>
        <path d="M -13.5 -3 L -12.2 -18.5 Q -11.6 -20.6 -9.7 -19.2 L -2.8 -11.2 Z" className={s.fur} />
        <path d="M -11.4 -6.6 L -10.6 -16 L -5.4 -10.8 Z" className={s.ear} />
      </g>
      <g className={s.earR}>
        <path d="M 13.5 -3 L 12.2 -18.5 Q 11.6 -20.6 9.7 -19.2 L 2.8 -11.2 Z" className={s.fur} />
        <path d="M 11.4 -6.6 L 10.6 -16 L 5.4 -10.8 Z" className={s.ear} />
      </g>

      <path d="M -15.5 1 C -15.5 -8 -8.5 -12.5 0 -12.5 C 8.5 -12.5 15.5 -8 15.5 1 C 15.5 8.5 9 12.5 0 12.5 C -9 12.5 -15.5 8.5 -15.5 1 Z" className={s.head} />
      <path d="M -3.2 -12 L -2.6 -8.4 M 0 -12.5 L 0 -8.2 M 3.2 -12 L 2.6 -8.4" className={s.stripe} />
      <ellipse cx="-5" cy="-7" rx="8" ry="4" className={s.sheen} />
      <ellipse cx="0" cy="6.3" rx="7.6" ry="5.4" className={s.cream} />
      <ellipse cx="-9.8" cy="4.8" rx="3.2" ry="2" className={s.blush} />
      <ellipse cx="9.8" cy="4.8" rx="3.2" ry="2" className={s.blush} />

      {mood === 'open' && (
        <g className={s.blink}>
          <g ref={eyesRef}>
            <ellipse cx="-5.6" cy="0" rx="2.8" ry="3.4" className={s.eye} />
            <ellipse cx="5.6" cy="0" rx="2.8" ry="3.4" className={s.eye} />
            <circle cx="-4.5" cy="-1.3" r="1.2" className={s.shine} />
            <circle cx="6.7" cy="-1.3" r="1.2" className={s.shine} />
            <circle cx="-6.5" cy="1.4" r="0.55" className={s.shine} />
            <circle cx="4.7" cy="1.4" r="0.55" className={s.shine} />
          </g>
        </g>
      )}
      {(mood === 'happy' || mood === 'yawn') && <path d="M -8.4 1 Q -5.6 -2 -2.8 1 M 2.8 1 Q 5.6 -2 8.4 1" className={s.eyeLine} />}
      {mood === 'closed' && <path d="M -8.4 0 Q -5.6 2.6 -2.8 0 M 2.8 0 Q 5.6 2.6 8.4 0" className={s.eyeLine} />}

      <path d="M -1.8 3.3 Q 0 2.9 1.8 3.3 Q 1.2 4.9 0 5.3 Q -1.2 4.9 -1.8 3.3 Z" className={s.nose} />
      {mood === 'yawn' ? (
        <ellipse cx="0" cy="7.7" rx="2.2" ry="2.6" className={s.mouthOpen} />
      ) : (
        <path d="M -2.4 6.3 Q -1.2 7.7 0 6.3 Q 1.2 7.7 2.4 6.3" className={s.line} />
      )}
      <path d="M -12 5 L -19 3.6 M -12 7 L -19 7.6 M 12 5 L 19 3.6 M 12 7 L 19 7.6" className={s.whisker} />

      {collar && (
        <g>
          <path d="M -9 10.6 Q 0 15.2 9 10.6" className={s.collar} />
          <circle cx="0" cy="13.9" r="2.1" className={s.tag} />
          <circle cx="-0.6" cy="13.3" r="0.6" className={s.shine} />
        </g>
      )}
    </g>
  )
}

/** A leg that pivots at its top, with a white sock. */
function Leg({ x, y, h, far = false, className = '' }: { x: number; y: number; h: number; far?: boolean; className?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`${s.leg} ${className}`}>
        <rect x="-3.3" y="0" width="6.6" height={h} rx="3.3" className={far ? s.shade : s.fur} />
        <rect x="-3.3" y={h - 5.2} width="6.6" height="5.2" rx="2.6" className={far ? s.creamShade : s.cream} />
      </g>
    </g>
  )
}

/** A soft, round tail with a lighter top edge. */
function Tail({ d }: { d: string }) {
  return (
    <>
      <path d={d} className={s.tailLo} />
      <path d={d} className={s.tailFill} />
    </>
  )
}

function StandPose({ mood, eyesRef }: { mood: Mood; eyesRef?: RefObject<SVGGElement | null> }) {
  return (
    <>
      <g className={s.tail} style={{ transformOrigin: '35px 54px' }}>
        <Tail d="M 35 54 C 24 52 19 43 21 33 C 22.5 26.5 27.5 24.5 30 26.5" />
      </g>
      <Leg x={44} y={60} h={26} far className={s.legB} />
      <Leg x={76} y={60} h={26} far className={s.legA} />
      <g className={s.bob}>
        <path d="M 32 56 C 32 46 42 42 54 42 L 72 42 C 82 42 88 47 88 55 C 88 63 82 67 72 67 L 46 67 C 37 67 32 63 32 56 Z" className={s.fur} />
        <path d="M 46 43.4 Q 48.6 48 47.4 52 M 55 42.4 Q 57.6 47.4 56.4 51.4 M 64 42.4 Q 66.6 47.4 65.4 51.4" className={s.stripe} />
        <ellipse cx="54" cy="45.5" rx="17" ry="2.8" className={s.sheen} />
        <ellipse cx="68" cy="63.4" rx="13" ry="3.8" className={s.cream} />
        <ellipse cx="83" cy="51" rx="9" ry="5" className={s.ao} />
      </g>
      <Leg x={50} y={61} h={25} className={s.legA} />
      <Leg x={82} y={61} h={25} className={s.legB} />
      <g className={s.bob}>
        <g transform="translate(90 39)">
          <Head mood={mood} eyesRef={eyesRef} />
        </g>
      </g>
    </>
  )
}

function SitPose({ mood, eyesRef, grooming }: { mood: Mood; eyesRef?: RefObject<SVGGElement | null>; grooming: boolean }) {
  return (
    <>
      <g className={s.tailRest} style={{ transformOrigin: '40px 84px' }}>
        <Tail d="M 40 84 C 52 88.5 70 88.5 82 84.5 C 85 83.5 87 82 86.5 79.5" />
      </g>
      <Leg x={66} y={64} h={22} far />
      <path d="M 47 80 C 41 67 49 48 63 45.5 C 74 43.5 80 51 78 62 C 77 69 75 75 73 80 Z" className={s.fur} />
      <ellipse cx="48" cy="72.5" rx="16.5" ry="13.5" className={s.fur} />
      <path d="M 37.5 63.5 Q 42 65.5 42.5 70 M 44.5 60.5 Q 49 62.5 49.5 67" className={s.stripe} />
      <ellipse cx="45" cy="62" rx="9" ry="3.4" className={s.sheen} />
      <path d="M 66 52 C 72 52 75 58 73.5 66 C 72.5 71 70 74 67 75 C 64 70 63 58 66 52 Z" className={s.cream} />
      <ellipse cx="69" cy="51" rx="9" ry="4.4" className={s.ao} />
      <ellipse cx="42" cy="84.4" rx="6.5" ry="2.6" className={s.cream} />
      {!grooming && <Leg x={72} y={64} h={22} />}
      <g transform="translate(68 38)">
        <g className={grooming ? s.groomHead : ''}>
          <Head mood={mood} eyesRef={eyesRef} />
        </g>
      </g>
      {grooming && <Leg x={72} y={64} h={22} className={s.groomPaw} />}
    </>
  )
}

function LoafPose({ mood, eyesRef }: { mood: Mood; eyesRef?: RefObject<SVGGElement | null> }) {
  return (
    <>
      <g className={s.tailRest} style={{ transformOrigin: '34px 82px' }}>
        <Tail d="M 34 82 C 26 84.5 19.5 81.5 19 75 C 18.7 71 21 69 23 70" />
      </g>
      <g className={s.breathe}>
        <path d="M 30 86 C 28 71 40 60 58 60 C 77 60 88 69 88 86 Z" className={s.fur} />
        <path d="M 44 61.6 Q 46.5 66 45.5 70 M 53 60.4 Q 55.5 65 54.5 69 M 62 60.6 Q 64.5 65 63.5 69" className={s.stripe} />
        <ellipse cx="54" cy="63.5" rx="16" ry="3" className={s.sheen} />
        <ellipse cx="80" cy="70" rx="9" ry="5" className={s.ao} />
      </g>
      <ellipse cx="79" cy="85.2" rx="5" ry="2.4" className={s.cream} />
      <ellipse cx="88" cy="85.4" rx="5" ry="2.4" className={s.cream} />
      <g transform="translate(86 56)">
        <Head mood={mood} eyesRef={eyesRef} />
      </g>
    </>
  )
}

function SleepPose() {
  return (
    <>
      <g className={s.breatheSlow}>
        <ellipse cx="58" cy="74" rx="27" ry="12.5" className={s.fur} />
        <path d="M 44 62.6 Q 46.5 67 45.5 71 M 53 61.8 Q 55.5 66 54.5 70 M 62 61.8 Q 64.5 66 63.5 70" className={s.stripe} />
        <ellipse cx="54" cy="65" rx="15" ry="3" className={s.sheen} />
      </g>
      <Tail d="M 33 78 C 36 88 62 89.5 78 85.5" />
      <ellipse cx="74" cy="76" rx="9" ry="6" className={s.ao} />
      <g transform="translate(80 72) rotate(-10) scale(0.92)">
        <Head mood="closed" collar={false} />
      </g>
    </>
  )
}

function StretchPose() {
  return (
    <>
      <g className={s.tail} style={{ transformOrigin: '33px 50px' }}>
        <Tail d="M 33 50 C 25 41 26 29 34 22.5" />
      </g>
      <Leg x={40} y={56} h={30} far />
      <rect x="74" y="78.4" width="26" height="6.6" rx="3.3" className={s.shade} />
      <rect x="95" y="78.4" width="5" height="6.6" rx="3" className={s.creamShade} />
      <path d="M 30 52 C 29 44 38 41 47 45 L 77 63 C 86 68 85 79 76 79 L 54 73 C 40 69 31 61 30 52 Z" className={s.fur} />
      <path d="M 44 46 Q 44 51 41 54 M 52 50.5 Q 52 55.5 49 58.5 M 60 55.5 Q 60 60.5 57 63.5" className={s.stripe} />
      <ellipse cx="44" cy="46.5" rx="10" ry="2.6" className={s.sheen} />
      <rect x="72" y="79.4" width="27" height="6.6" rx="3.3" className={s.fur} />
      <rect x="94" y="79.4" width="5.2" height="6.6" rx="3" className={s.cream} />
      <Leg x={46} y={57} h={29} />
      <g transform="translate(86 66)">
        <Head mood="yawn" />
      </g>
    </>
  )
}

export default function CatSvg({ state, gait = 'walk', petted = false, reduced = false, eyesRef, className = '' }: CatSvgProps) {
  const pose = POSE_FOR_STATE[state]
  const mood: Mood = petted || state === 'grooming' ? 'happy' : 'open'

  const classes = [s.cat, state === 'walking' ? s.walking : '', gait === 'trot' ? s.trot : '', reduced ? s.still : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <svg viewBox="0 0 120 90" width="96" height="72" className={classes} aria-hidden="true" focusable="false">
      <Defs />
      <g key={pose} className={reduced ? '' : s.poseIn}>
        {pose === 'stand' && <StandPose mood={mood} eyesRef={eyesRef} />}
        {pose === 'sit' && <SitPose mood={mood} eyesRef={eyesRef} grooming={state === 'grooming' && !reduced} />}
        {pose === 'loaf' && <LoafPose mood={mood} eyesRef={eyesRef} />}
        {pose === 'sleep' && <SleepPose />}
        {pose === 'stretch' && <StretchPose />}
      </g>
    </svg>
  )
}
