import { useState } from 'react'
import { motion as Motion } from 'framer-motion'
import { FiArrowUp, FiCheck, FiChevronRight, FiCopy, FiGithub, FiLinkedin, FiMail } from 'react-icons/fi'
import portraitImg from '../../assets/me-portrait.png'
import { contactLinks, personalInfo } from '../../data/portfolioData'
import { prefersReducedMotion } from '../../config/motion'
import { soundFx } from '../../utils/sound'
import Reveal from '../ui/Reveal'
import SectionHeader from '../ui/SectionHeader'

const mailHref = contactLinks[0].href

/** A short message thread: bubbles pop in one after another, the last after a typing indicator. */
function Thread() {
  const reduced = prefersReducedMotion()
  const pop = (delay: number) => ({
    initial: reduced ? false : { opacity: 0, scale: 0.6, y: 12 },
    whileInView: { opacity: 1, scale: 1, y: 0 },
    viewport: { once: true, margin: '0px 0px -15% 0px' },
    transition: { type: 'spring' as const, stiffness: 320, damping: 22, delay },
  })

  return (
    <div className="ios-group flex h-full flex-col gap-2 p-4 sm:p-5">
      <p className="mb-2 text-center text-[0.75rem] font-medium text-[var(--text-subtle)]">Today</p>
      <Motion.p {...pop(0.1)} className="bubble bubble-in">
        Hi! I&rsquo;m Ivan, a full-stack developer in Davao City.
      </Motion.p>
      <Motion.p {...pop(0.55)} className="bubble bubble-in">
        Open to internships, full-time roles and collaborations.
      </Motion.p>
      <Motion.p {...pop(1)} className="bubble bubble-in">
        Got a project, a role or a question?
      </Motion.p>
      <Motion.p {...pop(1.7)} className="bubble bubble-out">
        Let&rsquo;s build something together.
      </Motion.p>
      <Motion.span
        initial={reduced ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        transition={{ delay: 2.1 }}
        className="self-end pr-1 text-[0.7rem] text-[var(--text-subtle)]"
      >
        Delivered
      </Motion.span>

      <a
        href={mailHref}
        target="_blank"
        rel="noreferrer"
        onClick={() => soundFx.playClick()}
        className="group mt-auto flex items-center gap-2 rounded-full border border-[var(--hairline)] py-1.5 pr-1.5 pl-4 text-[0.95rem] text-[var(--text-subtle)] transition-colors hover:border-[var(--accent)]"
      >
        <span className="flex-1">Send me a message</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--imessage)] text-white transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110">
          <FiArrowUp size={16} />
        </span>
      </a>
    </div>
  )
}

export default function Contact() {
  const [copied, setCopied] = useState(false)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email)
      soundFx.playClick()
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${personalInfo.email}`
    }
  }

  return (
    <section id="contact" className="section pb-10">
      <div className="container-page">
        <SectionHeader
          title="Contact"
          subtitle={
            <>
              Let&rsquo;s build something <span className="emph">together.</span>
            </>
          }
        />

        <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
          <Reveal className="lg:col-span-7">
            <div className="ios-group p-6 text-center sm:p-8">
              <img src={portraitImg} alt="" className="mx-auto h-24 w-24 rounded-full object-cover object-top" />
              <h3 className="mt-4 text-[1.6rem] font-bold tracking-[-0.025em]">{personalInfo.name}</h3>
              <p className="mt-0.5 text-[var(--text-muted)]">Full-stack developer &middot; Aspiring Cloud Architect</p>

              <div className="mx-auto mt-6 grid max-w-md grid-cols-4 gap-2 sm:gap-3">
                <a href={mailHref} target="_blank" rel="noreferrer" className="contact-action" onClick={() => soundFx.playClick()}>
                  <FiMail />
                  mail
                </a>
                <button type="button" onClick={copyEmail} className="contact-action" aria-live="polite">
                  {copied ? <FiCheck /> : <FiCopy />}
                  {copied ? 'copied' : 'copy'}
                </button>
                <a href={personalInfo.github} target="_blank" rel="noreferrer" className="contact-action" onClick={() => soundFx.playClick()}>
                  <FiGithub />
                  github
                </a>
                <a href={personalInfo.linkedin} target="_blank" rel="noreferrer" className="contact-action" onClick={() => soundFx.playClick()}>
                  <FiLinkedin />
                  linkedin
                </a>
              </div>
            </div>

            <ul className="ios-group ios-sep mt-4">
              {contactLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href} target="_blank" rel="noreferrer" className="ios-row ios-row-btn group">
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.8rem] text-[var(--text-muted)]">{link.label.toLowerCase()}</span>
                      <span className="block truncate text-[var(--accent)]">{link.value}</span>
                    </span>
                    <FiChevronRight size={18} className="ios-chevron transition-transform duration-300 group-hover:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1} className="relative lg:col-span-5">
            <Thread />
          </Reveal>
        </div>
      </div>

      {/* Sign-off */}
      <div className="container-page mt-16 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[0.8rem] text-[var(--text-subtle)]">
        <span>
          &copy; {new Date().getFullYear()} {personalInfo.name}
        </span>
        <span className="hidden sm:inline">Designed &amp; built in Davao City</span>
        <a href="#home" className="link-underline hover:text-[var(--text)]">
          Back to top
        </a>
      </div>
    </section>
  )
}
