import { motion } from 'framer-motion'

// Fade + rise when a block scrolls into view.
export function Reveal({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function Section({ id, children, className = '' }) {
  return (
    <section id={id} className={`mx-auto w-full max-w-5xl px-5 py-14 sm:py-20 ${className}`}>
      {children}
    </section>
  )
}

export function SectionHeading({ label, title, action }) {
  return (
    <Reveal className="mb-10 flex items-end justify-between gap-4">
      <div>
        <p className="font-mono text-xs tracking-wider text-accent/80">// {label}</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h2>
      </div>
      {action}
    </Reveal>
  )
}

export function Chip({ children, icon: Icon }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-zinc-300">
      {Icon && <Icon className="h-3.5 w-3.5 text-zinc-400" aria-hidden />}
      {children}
    </span>
  )
}

export function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-white/[0.025] backdrop-blur-sm transition-colors hover:border-white/20 ${className}`}
    >
      {children}
    </div>
  )
}

export function IconLink({ href, label, children }) {
  const external = href.startsWith('http')
  return (
    <a
      href={href}
      aria-label={label}
      title={label}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-zinc-300 transition hover:border-accent/60 hover:text-accent"
    >
      {children}
    </a>
  )
}
