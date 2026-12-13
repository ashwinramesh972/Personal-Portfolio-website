import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, FileText, ArrowDown } from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import { FaLinkedin } from 'react-icons/fa'
import { profile } from '../data/profile'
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

export default function Hero() {
  const [first, second] = profile.role.toUpperCase().split(' ')

  return (
    <section id="home" className="relative flex min-h-svh items-center justify-center overflow-hidden px-5 pb-20 pt-28 sm:pt-32">
      <div className="hero-glow pointer-events-none absolute inset-0" />
      <div className="grid-bg pointer-events-none absolute inset-0" />

      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center text-center">
        <motion.div {...rise(0.1)} className="flex items-center gap-3">
          <Avatar />
          <div className="text-left">
            <p className="text-lg font-bold text-white">{profile.name}</p>
            <p className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs text-zinc-300">
              <IndiaFlag className="h-3 w-[18px] shrink-0" />
              Based in {profile.location}
            </p>
          </div>
        </motion.div>

        <h1 className="mt-8 font-black leading-[0.88] tracking-tighter text-white">
          <motion.span {...rise(0.25)} className="block text-[14.5vw] sm:text-8xl md:text-9xl">
            {first}
          </motion.span>
          <motion.span
            {...rise(0.4)}
            className="block bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-[14.5vw] text-transparent sm:text-8xl md:text-9xl"
          >
            {second}
          </motion.span>
        </h1>

        <motion.p {...rise(0.55)} className="mt-6 font-mono text-sm text-accent sm:text-base">
          {profile.stack}
        </motion.p>
        <motion.p {...rise(0.65)} className="mt-4 max-w-xl text-base text-zinc-400 sm:text-lg">
          {profile.tagline} {profile.intro.split('.')[0]}.
        </motion.p>

        <motion.div {...rise(0.8)} className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={profile.resume}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
          >
            <FileText className="h-4 w-4" aria-hidden /> Resume
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-white/50"
          >
            <Mail className="h-4 w-4" aria-hidden /> Contact me
          </a>
        </motion.div>

        <motion.div {...rise(0.9)} className="mt-6 flex gap-3">
          <IconLink href={profile.github} label="GitHub">
            <SiGithub className="h-4 w-4" />
          </IconLink>
          <IconLink href={profile.linkedin} label="LinkedIn">
            <FaLinkedin className="h-4 w-4" />
          </IconLink>
          <IconLink href={`mailto:${profile.email}`} label="Email">
            <Mail className="h-4 w-4" />
          </IconLink>
        </motion.div>
      </div>

      <motion.a
        href="#experience"
        aria-label="Scroll to experience"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{ opacity: { delay: 1.2 }, y: { repeat: Infinity, duration: 2 } }}
        className="absolute bottom-8 text-zinc-500 hover:text-white"
      >
        <ArrowDown className="h-5 w-5" />
      </motion.a>
    </section>
  )
}
