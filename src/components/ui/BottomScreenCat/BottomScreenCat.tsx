import { CAT, POSE_FOR_STATE, type CatPose } from './catConfig'
import CatSvg from './CatSvg'
import { useCatStateMachine } from './useCatStateMachine'
import s from './BottomScreenCat.module.css'

export interface BottomScreenCatProps {
  theme?: 'dark' | 'light'
}

/** Where the head sits in each pose, as a share of the cat's width (facing right) */
const HEAD_X: Record<CatPose, number> = { stand: 0.75, sit: 0.57, loaf: 0.72, sleep: 0.67, stretch: 0.72 }

/**
 * The site cat. It strolls along the bottom of the screen, rests, grooms,
 * naps, comes over when the cursor nears the bottom, purrs (hearts) when
 * hovered and jumps with a meow when clicked.
 */
export default function BottomScreenCat({ theme = 'light' }: BottomScreenCatProps) {
  const cat = useCatStateMachine()
  const pose = POSE_FOR_STATE[cat.state]
  const headX = (cat.facing === 1 ? HEAD_X[pose] : 1 - HEAD_X[pose]) * CAT.width

  return (
    <div ref={cat.containerRef} aria-hidden="true" data-theme={theme} className={s.container}>
      <div
        ref={cat.wrapperRef}
        className={s.wrapper}
        onPointerEnter={cat.onPointerEnter}
        onPointerLeave={cat.onPointerLeave}
        onClick={cat.onClick}
        title="Pet me, or click to make me jump"
      >
        <svg className={s.shadow} viewBox="0 0 120 90" width={CAT.width} height={CAT.height}>
          <ellipse
            cx="60"
            cy="86.8"
            rx={pose === 'sleep' ? 31 : pose === 'sit' ? 24 : 29}
            ry="2.6"
            className={`${s.shadowShape} ${cat.state === 'jumping' ? s.shadowAir : ''}`}
          />
        </svg>

        <div ref={cat.bodyRef} className={s.body}>
          <CatSvg state={cat.state} gait={cat.gait} petted={cat.petted} reduced={cat.reduced} eyesRef={cat.eyesRef} />
        </div>

        <div ref={cat.overlayRef} className={s.overlay}>
          <div className={s.anchor} style={{ left: headX, ['--zdir' as string]: cat.facing }}>
            {cat.meowing && <span className={s.meow}>meow!</span>}

            {cat.petted && !cat.meowing && !cat.reduced && (
              <span className={s.hearts}>
                {[0, 1, 2].map((i) => (
                  <svg key={i} viewBox="0 0 12 11" className={s.heart}>
                    <path d="M 6 10.4 C 1.4 7.2 0 5 0 3.2 C 0 1.4 1.4 0 3.1 0 C 4.4 0 5.4 0.8 6 1.8 C 6.6 0.8 7.6 0 8.9 0 C 10.6 0 12 1.4 12 3.2 C 12 5 10.6 7.2 6 10.4 Z" />
                  </svg>
                ))}
              </span>
            )}

            {cat.state === 'sleeping' && !cat.reduced && (
              <span className={s.zzz}>
                <span>z</span>
                <span>z</span>
                <span>z</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
