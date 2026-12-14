import { Briefcase } from 'lucide-react'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { work, education } from '../data/experience'
import { Section, SectionHeading, Chip, Card, Reveal } from './ui'

const tabs = [
  { id: 'work', label: 'Work', items: work },
  { id: 'education', label: 'Education', items: education },
]

function TimelineItem({ item }) {
  return (
    <li className="relative pl-14">
      {item.logo ? (
        <img
          src={item.logo}
          alt={`${item.org} logo`}
          loading="lazy"
          className="absolute left-0 top-0 h-10 w-10 rounded-full border border-white/15 bg-white object-contain p-0.5"
        />
      ) : (
        <div className="absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-zinc-900 font-mono text-xs font-semibold text-accent">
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
              className="relative space-y-10 before:absolute before:bottom-2 before:left-5 before:top-10 before:w-px before:bg-white/10"
            >
              {current.items.map((item) => (
                <TimelineItem key={item.org} item={item} />
              ))}
            </motion.ul>
          </AnimatePresence>
        </Card>
      </Reveal>
    </Section>
  )
}
