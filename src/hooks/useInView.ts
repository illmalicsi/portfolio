import { useEffect, useState, type RefObject } from 'react'

/**
 * Tracks whether an element is near the viewport. Used to pause / unmount
 * WebGL canvases that are off-screen so they don't burn GPU time.
 */
export function useInView<T extends Element>(ref: RefObject<T | null>, rootMargin = '200px') {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, rootMargin])

  return inView
}
