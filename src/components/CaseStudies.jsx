import { Sparkles } from 'lucide-react'
import { caseStudies } from '../data/caseStudies'
import { Section, SectionHeading, Chip, Card, Reveal } from './ui'

function CaseStudy({ study, index }) {
  return (
    <Reveal delay={index * 0.08}>
      <Card className="group grid gap-6 p-6 sm:p-8 md:grid-cols-[250px_1fr]">
        <div className="border-b border-white/10 pb-6 md:border-b-0 md:border-r md:pb-0 md:pr-6">
          <p className="bg-gradient-to-br from-accent to-emerald-400 bg-clip-text text-5xl font-black tracking-tight text-transparent lg:text-6xl">
            {study.metric}
          </p>
          <p className="mt-2 text-sm leading-snug text-zinc-400">{study.metricLabel}</p>
        </div>

        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-2xl font-bold text-white">{study.name}</h3>
            <span className="font-mono text-xs text-zinc-500">{study.period}</span>
          </div>
          <p className="text-sm text-accent/80">{study.kind}</p>
          <p className="mt-3 text-zinc-300">{study.summary}</p>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-zinc-400">
            {study.highlights.map((h) => (
              <li key={h} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent/70" />
                {h}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {study.stack.map((s) => (
              <Chip key={s}>{s}</Chip>
            ))}
          </div>
        </div>
      </Card>
    </Reveal>
  )
}

export default function CaseStudies() {
  return (
    <Section id="work">
      <SectionHeading label="Featured work" icon={Sparkles} title="Production systems I built" />
      <Reveal>
        <p className="-mt-6 mb-8 max-w-3xl text-sm text-zinc-500">
          Client projects at EchoApps360. The code is private, so here’s what I owned and the numbers behind it.
        </p>
      </Reveal>
      <div className="space-y-5">
        {caseStudies.map((s, i) => (
          <CaseStudy key={s.name} study={s} index={i} />
        ))}
      </div>
    </Section>
  )
}
