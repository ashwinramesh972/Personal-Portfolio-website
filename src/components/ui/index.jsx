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

// `line` puts the travelling request on one side of the section: 'left' or 'right'.
export function Section({ id, children, className = '', wide = false, line }) {
  return (
    <section
      id={id}
      className={`mx-auto w-full px-5 py-14 sm:py-20 ${wide ? 'max-w-6xl' : 'max-w-5xl'} ${className}`}
    >
      <div data-line={line}>{children}</div>
    </section>
  )
}

// Small pill above a section title: accent icon + label.
export function SectionLabel({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/[0.08] px-3 py-1 text-xs font-medium tracking-wide text-accent">
      {Icon && <Icon className="h-3.5 w-3.5" aria-hidden />}
      {children}
    </span>
  )
}

export function SectionHeading({ label, icon, title, action }) {
  return (
    <Reveal className="mb-10 flex items-end justify-between gap-4">
      <div>
        <SectionLabel icon={icon}>{label}</SectionLabel>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h2>
      </div>
      {action}
    </Reveal>
  )
}

// `state` is 'lit' or 'dim' while a filter is on.
export function Chip({ children, icon: Icon, state, style }) {
  const colours = {
    lit: 'border-accent bg-accent text-black',
    dim: 'border-white/5 text-zinc-500',
  }
  return (
    <span
      style={style}
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-300 ${
        colours[state] ?? 'border-white/10 bg-white/[0.04] text-zinc-300'
      }`}
    >
      {Icon && <Icon className="h-3.5 w-3.5 opacity-70" aria-hidden />}
      {children}
    </span>
  )
}

export function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-white/[0.025] transition-colors hover:border-white/20 ${className}`}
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
