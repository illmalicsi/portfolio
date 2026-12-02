import { motion as Motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { PRIMARY_EASE_CURVE, prefersReducedMotion } from '../../config/motion'

interface RevealProps {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  as?: 'div' | 'li' | 'article'
}

/** Fades, lifts and de-blurs content in the first time it scrolls into view. */
export default function Reveal({ children, delay = 0, y = 28, className, as = 'div' }: RevealProps) {
  const Tag = Motion[as]
  if (prefersReducedMotion()) return <Tag className={className}>{children}</Tag>
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, delay, ease: PRIMARY_EASE_CURVE }}
    >
      {children}
    </Tag>
  )
}


