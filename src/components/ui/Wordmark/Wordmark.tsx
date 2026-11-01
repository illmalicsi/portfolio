import styles from './Wordmark.module.css'

interface WordmarkProps {
  /** `header` (30px, 24px on small screens) or `display` (76px with rule + full name, centred). */
  variant?: 'header' | 'display'
  href?: string
  className?: string
}

/** The <louie/> developer wordmark, rendered as live text and linked to home. */
export default function Wordmark({ variant = 'header', href = '#home', className }: WordmarkProps) {
  const link = (
    <a href={href} aria-label="Louie Malicsi, home" className={styles.link}>
      <span className={styles.mark} aria-hidden="true">
        <span className={styles.bracket}>&lt;</span>
        <span className={styles.word}>louie</span>
        <span className={styles.slash}>/</span>
        <span className={styles.bracket}>&gt;</span>
      </span>
    </a>
  )

  const classes = [styles.root, styles[variant], className].filter(Boolean).join(' ')

  if (variant === 'header') {
    return <span className={classes}>{link}</span>
  }

  return (
    <div className={classes}>
      {link}
      <span className={styles.rule} aria-hidden="true" />
      <p className={styles.name}>IVAN LOUIE L. MALICSI</p>
    </div>
  )
}
