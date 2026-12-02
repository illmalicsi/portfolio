import { useEffect } from 'react'

/**
 * Liquid Glass support, mounted once:
 * - an SVG filter that bends whatever sits behind `.liquid` surfaces
 *   (Chromium renders SVG filters in backdrop-filter; other browsers keep the frosted fallback);
 * - a pointer light: the `.liquid` element under the cursor gets `--lx` / `--ly`
 *   so its specular highlight follows the pointer.
 */
export default function LiquidGlass() {
  useEffect(() => {
    const ua = navigator.userAgent
    const chromium = /Chrome\/\d+/.test(ua) && !/Firefox|FxiOS|CriOS/.test(ua)
    if (chromium) document.documentElement.classList.add('lg-refract')

    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let lit: HTMLElement | null = null
    const onMove = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null
      const el = target?.closest<HTMLElement>('.liquid') ?? null
      if (el !== lit) {
        lit?.removeAttribute('data-lit')
        lit = el
        el?.setAttribute('data-lit', '')
      }
      if (el) {
        const r = el.getBoundingClientRect()
        el.style.setProperty('--lx', `${e.clientX - r.left}px`)
        el.style.setProperty('--ly', `${e.clientY - r.top}px`)
      }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      lit?.removeAttribute('data-lit')
    }
  }, [])

  return (
    <svg aria-hidden width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
      <filter id="liquid-refract" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="2" seed="11" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="3" result="soft" />
        <feDisplacementMap in="SourceGraphic" in2="soft" scale="34" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      {/* Frosted variant for bars and buttons that sit over text: same lens, plus a soft blur */}
      <filter id="liquid-frost" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="2" seed="11" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="3" result="soft" />
        <feDisplacementMap in="SourceGraphic" in2="soft" scale="28" xChannelSelector="R" yChannelSelector="G" result="bent" />
        <feGaussianBlur in="bent" stdDeviation="9" edgeMode="duplicate" />
      </filter>
    </svg>
  )
}
