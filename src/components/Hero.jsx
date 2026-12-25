import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { Mail, FileText, ArrowDown, ArrowLeft, Play } from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import { FaLinkedin } from 'react-icons/fa'
import { caseStudies } from '../data/caseStudies'
import { engine } from '../data/engine'
import { profile } from '../data/profile'
import Engine from './engine/Engine'
import RollingLine from './engine/RollingLine'
import { useEngine } from './engine/useEngine'
import { IconLink } from './ui'

// Drawn as SVG: flag emojis don't render on Windows (they show as "IN").
function IndiaFlag({ className = '' }) {
  const spokes = Array.from({ length: 24 }, (_, i) => (i * 360) / 24)
  return (
    <svg viewBox="0 0 30 20" className={className} role="img" aria-label="India">
      <rect width="30" height="20" rx="2" fill="#fff" />
      <path d="M2 0h26a2 2 0 0 1 2 2v4.67H0V2a2 2 0 0 1 2-2z" fill="#FF9933" />
      <path d="M0 13.33h30V18a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2z" fill="#138808" />
      <g transform="translate(15 10)" stroke="#000080" fill="none">
        <circle r="2.9" strokeWidth="0.5" />
        {spokes.map((a) => (
          <line key={a} x2="2.9" strokeWidth="0.18" transform={`rotate(${a})`} />
        ))}
        <circle r="0.55" fill="#000080" stroke="none" />
      </g>
    </svg>
  )
}

const rise = (delay) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] },
})

function Avatar() {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-accent to-emerald-600 text-lg font-extrabold text-black ring-2 ring-white/20">
        AP
      </div>
    )
  }
  return (
    <img
      src={profile.photo}
      alt={profile.name}
      onError={() => setFailed(true)}
      className="h-14 w-14 rounded-full object-cover ring-2 ring-white/20"
    />
  )
}

const swap = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.2 },
}

function ClientButtons({ phase, client, ask, reset }) {
  return (
    <div className="mt-7 short:mt-4">
      <p id="engine-prompt" className="font-medium text-zinc-200">
        {engine.prompt}
      </p>
      <div role="group" aria-labelledby="engine-prompt" className="mt-3 flex flex-wrap justify-center gap-2">
        {caseStudies.map((study) => {
          const chosen = phase !== 'idle' && client === study
          return (
            <button
              key={study.id}
              type="button"
              aria-pressed={chosen}
              onClick={() => (chosen && phase === 'answer' ? reset() : ask(study))}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition active:scale-[0.97] ${
                chosen
                  ? 'border-accent bg-accent text-black'
                  : 'border-accent/40 bg-accent/10 text-accent hover:border-accent hover:bg-accent/20'
              }`}
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
              {study.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function Hero() {
  const section = useRef(null)
  const inView = useInView(section, { amount: 0.1 })
  const { phase, stage, client, speed, ask, reset } = useEngine()
  const answer = phase === 'answer' ? client.answer : null
  const [first, second] = answer ? answer.lines : profile.role.toUpperCase().split(' ')

  // Coming back up the page always shows the role again.
  useEffect(() => {
    if (!inView) reset()
  }, [inView, reset])

  return (
    <section
      ref={section}
      id="home"
      className="relative flex min-h-svh items-center justify-center overflow-hidden px-5 pb-20 pt-24 sm:pt-28 short:pb-14 short:pt-20"
    >
      <div className="hero-glow pointer-events-none absolute inset-0" />
      <div className="grid-bg pointer-events-none absolute inset-0" />

      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center text-center">
        <motion.div {...rise(0.1)} className="relative z-10 flex items-center gap-3">
          <Avatar />
          <div className="text-left">
            <p className="text-lg font-bold text-white">
              {profile.name}
              {/* Keeps the role on screen while the title shows an answer. */}
              {answer && <span className="font-medium text-zinc-300">, {profile.role}</span>}
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs text-zinc-300 max-[359px]:px-2 max-[359px]:text-[11px]">
              <IndiaFlag className="h-3 w-[18px] shrink-0" />
              {profile.location} · {profile.availability}
            </p>
          </div>
        </motion.div>

        <div className="relative mt-8 w-full short:mt-5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="absolute left-1/2 top-1/2 w-[118%] -translate-x-1/2 -translate-y-1/2 sm:w-[104%] short:w-[64%]"
          >
            <Engine speed={speed} phase={phase} stage={stage} />
          </motion.div>

          <h1 className="sr-only">
            {profile.name}, {profile.role}
          </h1>
          {/* While the engine works, the title turns to glass so the gears show through. */}
          <div
            aria-hidden="true"
            className={`relative font-black leading-none tracking-tighter text-white transition-opacity duration-300 ${
              phase === 'running' ? 'opacity-15' : ''
            }`}
          >
            <motion.div {...rise(0.25)} className="text-[14.5vw] sm:text-8xl md:text-9xl short:text-7xl">
              <RollingLine text={first} />
            </motion.div>
            <motion.div {...rise(0.4)} className="text-[14.5vw] sm:text-8xl md:text-9xl short:text-7xl">
              <RollingLine
                text={second}
                letterClass="bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent"
              />
            </motion.div>
          </div>
        </div>

        <motion.div {...rise(0.55)} className="relative mt-5 h-6 w-full font-mono text-sm text-accent sm:text-base">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p key={phase === 'running' ? stage : phase} {...swap}>
              {phase === 'running' ? engine.stages[stage] : answer ? client.name : profile.stack}
            </motion.p>
          </AnimatePresence>
        </motion.div>

        {/* Tall enough for the longest answer, so nothing below it moves. */}
        <motion.div
          {...rise(0.65)}
          aria-live="polite"
          className="relative mt-3 min-h-[8.25rem] w-full max-w-xl pb-4 text-base text-zinc-400 sm:pb-0 sm:min-h-[7.25rem] sm:text-lg"
        >
          {answer ? (
            <motion.div key={client.id} initial={swap.initial} animate={swap.animate} transition={swap.transition}>
              <p className="text-zinc-200">{answer.text}</p>
              <p className="mt-1 flex justify-center gap-6 text-base font-semibold">
                <a href={`#${client.id}`} className="inline-flex min-h-11 items-center gap-1.5 text-accent hover:underline">
                  {engine.link} <ArrowDown className="h-4 w-4" aria-hidden />
                </a>
                <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-1.5 text-zinc-300 hover:text-white">
                  <ArrowLeft className="h-4 w-4" aria-hidden /> {engine.back}
                </button>
              </p>
            </motion.div>
          ) : (
            <p>
              {profile.tagline} {profile.intro}
            </p>
          )}
        </motion.div>

        <motion.div {...rise(0.8)} className="flex flex-wrap items-center justify-center gap-3">
          <a
            href={profile.resume}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black transition hover:bg-zinc-200"
          >
            <FileText className="h-4 w-4" aria-hidden /> Resume
          </a>
          <a
            href="#contact"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-semibold text-white transition hover:border-white/50"
          >
            <Mail className="h-4 w-4" aria-hidden /> Contact me
          </a>
          <span className="flex gap-3">
            <IconLink href={profile.github} label="GitHub">
              <SiGithub className="h-4 w-4" />
            </IconLink>
            <IconLink href={profile.linkedin} label="LinkedIn">
              <FaLinkedin className="h-4 w-4" />
            </IconLink>
          </span>
        </motion.div>

        <motion.div {...rise(0.95)}>
          <ClientButtons phase={phase} client={client} ask={ask} reset={reset} />
        </motion.div>
      </div>

      {/* The request line that runs down the page starts here. */}
      <span data-line="start" className="absolute bottom-6 left-1/2" />
    </section>
  )
}
