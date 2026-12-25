import { ArrowRight, Briefcase, Footprints } from 'lucide-react'
import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { work, education } from '../data/experience'
import { journeyLink } from '../data/journey'
import { useReached } from '../hooks/useReached'
import { Link } from '../hooks/useRoute'
import { Section, SectionHeading, Chip, Card, Reveal } from './ui'

const tabs = [
  { id: 'work', label: 'Work', items: work },
  { id: 'education', label: 'Education', items: education },
]

function TimelineItem({ item }) {
  const ref = useRef(null)
  const reached = useReached(ref)
  // Each stop lights up as the travelling request passes it.
  const stop = `absolute left-0 top-0 h-10 w-10 rounded-full border transition duration-500 ${
    reached ? 'scale-110 border-accent ring-4 ring-accent/25' : 'border-white/15'
  }`

  return (
    <li ref={ref} className="relative pl-14">
      {item.logo ? (
        <img
          src={item.logo}
          alt={`${item.org} logo`}
          loading="lazy"
          className={`${stop} bg-white object-contain p-0.5`}
        />
      ) : (
        <div className={`${stop} grid place-items-center bg-zinc-900 font-mono text-xs font-semibold text-accent`}>
          {item.icon ? <item.icon className="h-[18px] w-[18px]" aria-hidden /> : item.initials}
        </div>
      )}
      <p className="font-mono text-xs text-zinc-500">{item.period}</p>
      <h3 className="mt-1 text-lg font-semibold text-white">{item.org}</h3>
      <p className="text-sm text-zinc-400">{item.role}</p>
      {item.points.length > 0 && (
        <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-zinc-300">
          {item.points.map((p) => (
            <li key={p} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent/70" />
              {p}
            </li>
          ))}
        </ul>
      )}
      {item.stack && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.stack.map((s) => (
            <Chip key={s}>{s}</Chip>
          ))}
        </div>
      )}
    </li>
  )
}

export default function Experience() {
  const [tab, setTab] = useState('work')
  const current = tabs.find((t) => t.id === tab)

  return (
    <Section id="experience">
      <SectionHeading label="Experience" icon={Briefcase} title="Where I’ve worked" />
      <Reveal>
        <div className="mb-4 grid grid-cols-2 rounded-xl border border-white/10 bg-white/[0.03] p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative rounded-lg py-2 text-sm font-medium transition-colors ${
                tab === t.id ? 'text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab === t.id && (
                <motion.span
                  layoutId="exp-tab"
                  className="absolute inset-0 rounded-lg bg-white"
                  transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                />
              )}
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>

        <Card className="p-6 sm:p-8">
          <AnimatePresence mode="wait">
            <motion.ul
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              data-line="rail"
              className="relative space-y-10"
            >
              {current.items.map((item) => (
                <TimelineItem key={item.org} item={item} />
              ))}
            </motion.ul>
          </AnimatePresence>
        </Card>

        {/* Solid background, so the travelling request passes behind the words */}
        <Link
          to="/journey"
          className="group mt-4 flex items-center gap-4 rounded-2xl border border-white/10 bg-[#0b0e12] p-4 transition-colors hover:border-accent/50 sm:px-6"
        >
          <Footprints className="h-5 w-5 shrink-0 text-accent" aria-hidden />
          <span className="flex-1">
            <span className="block font-semibold text-white">{journeyLink.title}</span>
            <span className="block text-sm text-zinc-400">{journeyLink.text}</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-1 group-hover:text-accent" aria-hidden />
        </Link>
      </Reveal>
    </Section>
  )
}
