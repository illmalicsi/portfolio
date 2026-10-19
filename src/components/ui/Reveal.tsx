import { motion as Motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { PRIMARY_EASE_CURVE } from '../../config/motion'

interface RevealProps {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  as?: 'div' | 'li' | 'article'
}

/** Fades + lifts content in the first time it scrolls into view. */
export default function Reveal({ children, delay = 0, y = 24, className, as = 'div' }: RevealProps) {
  const Tag = Motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, delay, ease: PRIMARY_EASE_CURVE }}
    >
      {children}
    </Tag>
  )
}
