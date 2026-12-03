import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { FiArrowUp, FiArrowUpRight, FiCheck, FiChevronRight, FiCopy, FiGithub, FiLinkedin, FiMail } from 'react-icons/fi'
import portraitImg from '../../assets/me-portrait.png'
import { contactLinks, personalInfo, projects } from '../../data/portfolioData'
import { singleHackathonBlog } from '../../data/hackathonBlogData'
import { prefersReducedMotion } from '../../config/motion'
import { useInView } from '../../hooks/useInView'
import { soundFx } from '../../utils/sound'
import Reveal from '../ui/Reveal'
import SectionHeader from '../ui/SectionHeader'

const mailHref = contactLinks[0].href
const timeFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit' })
const davaoTime = () => timeFmt.format(new Date())

interface ChatAction {
  label: string
  href: string
  external?: boolean
}

interface Msg {
  id: number
  from: 'ivan' | 'you'
  text: string
  action?: ChatAction
}

interface Suggestion {
  id: string
  ask: string
  replies: () => string[]
  action?: ChatAction
}

const lastCustomer = projects.find((p) => p.id === 'last-customer')
const hackathonPost = singleHackathonBlog

/** Every answer uses facts already on the site. Edit the wording to sound like you. */
const SUGGESTIONS: Suggestion[] = [
  {
    id: 'what',
    ask: 'What do you do?',
    replies: () => [
      "I'm a 4th-year CS student at Ateneo de Davao and a full-stack developer.",
      'I like building stuff you can almost touch: 3D, tactile interfaces and some applied AI.',
    ],
    action: { label: 'See my work', href: '#projects' },
  },
  {
    id: 'project',
    ask: 'Which project should I try first?',
    replies: () => [
      'Ooh, try Last Customer!',
      "It's a horror game that runs right in your browser. Every texture and sound is generated in code, no asset files.",
    ],
    action: lastCustomer?.demo ? { label: 'Play on itch.io', href: lastCustomer.demo, external: true } : undefined,
  },
  {
    id: 'cat',
    ask: 'Is that cat yours?',
    replies: () => ["Haha that's the site cat!", 'He wanders along the bottom of your screen and naps if you leave him alone long enough.'],
  },
  {
    id: 'work',
    ask: 'Are you open to work?',
    replies: () => ["Yep! I'm open to internships, full-time roles and collaborations.", "Email's the fastest way to reach me."],
    action: { label: 'Email me', href: mailHref, external: true },
  },
  {
    id: 'stack',
    ask: "What's your stack?",
    replies: () => [
      'Mostly React and TypeScript up front, Node and Postgres in the back.',
      'Gemini when there is AI involved, and Three.js when I want things to feel 3D.',
    ],
  },
  ...(hackathonPost
    ? [
        {
          id: 'nasa',
          ask: 'How was the NASA hackathon?',
          replies: () => [
            'Chaotic in the best way haha.',
            'Six of us built Tala Verde in 48 hours, including a 2:30 AM architecture pivot. I wrote the whole story on my blog.',
          ],
          action: { label: 'Read the story', href: `#blog/${hackathonPost.id}` },
        },
      ]
    : []),
  {
    id: 'next',
    ask: "What's next for you?",
    replies: () => ["I'm learning AWS right now, working toward becoming a Cloud Architect.", 'Still building for the web while I am at it.'],
  },
  {
    id: 'where',
    ask: 'Where are you based?',
    replies: () => [`Davao City, Philippines! It's ${davaoTime()} here right now.`],
  },
]

const VISIBLE_SUGGESTIONS = 3
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * An iMessage-style chat. Ivan greets the visitor, suggested questions sit above
 * the input, and each tap gets a typed reply. Free-typed messages cannot be read
 * here, so the reply turns them into a ready email draft instead.
 */
function Chat() {
  const reduced = prefersReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inView = useInView(rootRef, '0px')
  const [messages, setMessages] = useState<Msg[]>([])
  const [typing, setTyping] = useState(false)
  const [busy, setBusy] = useState(false)
  const [used, setUsed] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const [readUpTo, setReadUpTo] = useState(-1)
  const [time, setTime] = useState(davaoTime)
  const started = useRef(false)
  const alive = useRef(true)
  const nextId = useRef(0)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  useEffect(() => {
    const id = setInterval(() => setTime(davaoTime()), 30_000)
    return () => clearInterval(id)
  }, [])

  const push = useCallback((m: Omit<Msg, 'id'>) => {
    const id = nextId.current++
    setMessages((prev) => [...prev, { ...m, id }])
    return id
  }, [])

  const ivanSays = useCallback(
    async (texts: string[], action?: ChatAction) => {
      setBusy(true)
      for (let i = 0; i < texts.length; i++) {
        if (!alive.current) return
        setTyping(true)
        await wait(reduced ? 150 : 650 + Math.min(texts[i].length * 14, 1300))
        if (!alive.current) return
        setTyping(false)
        push({ from: 'ivan', text: texts[i], action: i === texts.length - 1 ? action : undefined })
        await wait(reduced ? 0 : 320)
      }
      setBusy(false)
    },
    [push, reduced]
  )

  const ask = useCallback(
    async (text: string, replies: string[], action?: ChatAction) => {
      soundFx.playClick()
      setBusy(true)
      const id = push({ from: 'you', text })
      await wait(reduced ? 0 : 650)
      if (!alive.current) return
      setReadUpTo(id)
      await ivanSays(replies, action)
    },
    [ivanSays, push, reduced]
  )

  // Greet once, the first time the chat scrolls into view
  useEffect(() => {
    if (!inView || started.current) return
    started.current = true
    const id = setTimeout(() => {
      void ivanSays(["Hey! I'm Ivan.", 'Ask me something below, or type your own message.'])
    }, 400)
    return () => clearTimeout(id)
  }, [inView, ivanSays])

  // Keep the newest message in view
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? 'auto' : 'smooth' })
  }, [messages.length, typing, reduced])

  const onSuggestion = (s: Suggestion) => {
    if (busy) return
    setUsed((u) => [...u, s.id])
    void ask(s.ask, s.replies(), s.action)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text || busy) return
    setDraft('')
    const href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(personalInfo.email)}&su=${encodeURIComponent(
      'Hi Ivan'
    )}&body=${encodeURIComponent(text)}`
    void ask(
      text,
      ["Haha I can't actually read messages here, this is just my website.", "Tap below and it'll open an email with your message ready. I'll reply from there!"],
      { label: 'Open email draft', href, external: true }
    )
  }

  const remaining = SUGGESTIONS.filter((s) => !used.includes(s.id)).slice(0, VISIBLE_SUGGESTIONS)
  const lastYouId = [...messages].reverse().find((m) => m.from === 'you')?.id

  return (
    <div ref={rootRef} className="ios-group flex h-[33rem] flex-col">
      <div className="flex shrink-0 items-center gap-3 border-b border-[var(--hairline)] px-4 py-3">
        <img src={portraitImg} alt="" className="h-9 w-9 rounded-full object-cover object-top" />
        <div className="min-w-0 flex-1">
          <p className="text-[0.95rem] font-semibold leading-tight">Ivan</p>
          <p className="text-[0.75rem] text-[var(--text-muted)]">Davao City &middot; {time}</p>
        </div>
      </div>

      <div
        ref={scrollRef}
        data-lenis-prevent
        role="log"
        aria-live="polite"
        aria-label="Chat with Ivan"
        className="no-scrollbar flex flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-4 py-4 [mask-image:linear-gradient(to_bottom,transparent,#000_28px)]"
      >
        <p className="mb-2 text-center text-[0.72rem] font-medium text-[var(--text-subtle)]">Today {time}</p>
        <AnimatePresence initial={false}>
          {messages.map((m, i) => {
            const mine = m.from === 'you'
            const nextSame = messages[i + 1]?.from === m.from
            const prevSame = messages[i - 1]?.from === m.from
            return (
              <Motion.div
                key={m.id}
                layout="position"
                initial={reduced ? false : { opacity: 0, scale: 0.6, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                style={{ transformOrigin: mine ? 'bottom right' : 'bottom left' }}
                className={`flex flex-col ${mine ? 'items-end' : 'items-start'} ${!prevSame && i > 0 ? 'mt-2' : ''}`}
              >
                <p className={`bubble ${mine ? 'bubble-out' : 'bubble-in'}`} data-tail={nextSame ? undefined : ''}>
                  {m.text}
                </p>
                {m.action && (
                  <a
                    href={m.action.href}
                    {...(m.action.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                    onClick={() => soundFx.playClick()}
                    className="group mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--fill)] px-3 py-1.5 text-[0.85rem] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--fill-strong)]"
                  >
                    {m.action.label}
                    <FiArrowUpRight size={14} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                )}
                {mine && m.id === lastYouId && (
                  <span className="mt-0.5 pr-1 text-[0.68rem] text-[var(--text-subtle)]">{readUpTo >= m.id ? 'Read' : 'Delivered'}</span>
                )}
              </Motion.div>
            )
          })}
          {typing && (
            <Motion.div
              key="typing"
              initial={reduced ? false : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ type: 'spring', stiffness: 380, damping: 26 }}
              style={{ transformOrigin: 'bottom left' }}
              className={`typing ${messages.at(-1)?.from === 'ivan' ? '' : 'mt-2'}`}
              aria-label="Ivan is typing"
            >
              <span />
              <span />
              <span />
            </Motion.div>
          )}
        </AnimatePresence>
      </div>

      {remaining.length > 0 && (
        <div className="flex shrink-0 flex-wrap justify-end gap-2 px-4 pt-1 pb-2.5" aria-label="Suggested questions">
          <AnimatePresence initial={false} mode="popLayout">
            {remaining.map((s) => (
              <Motion.button
                key={s.id}
                layout
                type="button"
                disabled={busy}
                onClick={() => onSuggestion(s)}
                initial={reduced ? false : { opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                className="suggestion"
              >
                {s.ask}
              </Motion.button>
            ))}
          </AnimatePresence>
        </div>
      )}

      <form onSubmit={onSubmit} className="flex shrink-0 items-center gap-2 border-t border-[var(--hairline)] px-3 py-2.5">
        <label htmlFor="chat-input" className="sr-only">
          Message Ivan
        </label>
        <input
          id="chat-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={500}
          autoComplete="off"
          placeholder="Message Ivan"
          className="h-9 min-w-0 flex-1 rounded-full border border-[var(--hairline)] bg-transparent px-4 text-[0.95rem] placeholder:text-[var(--text-subtle)] focus:border-[var(--imessage)]"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!draft.trim() || busy}
          className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full bg-[var(--imessage)] text-white transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-105 active:scale-95 disabled:cursor-default disabled:opacity-40 disabled:hover:scale-100"
        >
          <FiArrowUp size={17} />
        </button>
      </form>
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
          <Reveal className="lg:col-span-6">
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

          <Reveal delay={0.1} className="lg:col-span-6">
            <Chat />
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
