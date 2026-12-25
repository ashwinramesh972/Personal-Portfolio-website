import { useRef } from 'react'
import { Sparkles } from 'lucide-react'
import { caseStudies, moreClientWork } from '../data/caseStudies'
import { useReached, useReachedOnScreen } from '../hooks/useReached'
import BillingModel from './models/BillingModel'
import LeaveModel from './models/LeaveModel'
import RolesModel from './models/RolesModel'
import { Section, SectionHeading, Chip, Card, Reveal } from './ui'

const MODELS = { aura: BillingModel, uniwatcher: RolesModel, clarity360: LeaveModel }

function Highlights({ items }) {
  return (
    <ul className="mt-5 space-y-3 leading-relaxed text-zinc-300">
      {items.map((h) => (
        <li key={h} className="flex gap-2">
          <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent/70" />
          {h}
        </li>
      ))}
    </ul>
  )
}

function Stack({ items }) {
  return (
    <div className="mt-5 flex flex-wrap gap-1.5">
      {items.map((s) => (
        <Chip key={s}>{s}</Chip>
      ))}
    </div>
  )
}

function CaseStudy({ study, index }) {
  const ref = useRef(null)
  const model = useRef(null)
  const reached = useReached(ref)
  const modelActive = useReachedOnScreen(model)
  const Model = MODELS[study.id]

  return (
    <Reveal delay={index * 0.08}>
      <Card
        className={`grid gap-6 p-5 duration-700 sm:p-8 md:grid-cols-[290px_1fr] md:grid-rows-[auto_1fr] md:gap-x-8 ${
          reached ? 'border-accent/40' : ''
        }`}
      >
        <div ref={ref}>
          <p className="bg-gradient-to-br from-accent to-emerald-400 bg-clip-text text-5xl font-black tracking-tight text-transparent lg:text-6xl">
            {study.metric}
          </p>
          <p className="mt-2 text-sm leading-snug text-zinc-400">{study.metricLabel}</p>
        </div>

        <div className="border-t border-white/10 pt-6 md:row-span-2 md:border-l md:border-t-0 md:pl-8 md:pt-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 id={study.id} className="scroll-mt-32 text-2xl font-bold text-white sm:text-3xl">
              {study.name}
            </h3>
            <span className="font-mono text-xs text-zinc-400">{study.period}</span>
          </div>
          <p className="text-sm text-accent/80">{study.kind}</p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium text-zinc-200">
            {study.scale.map((fact) => (
              <li key={fact} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                {fact}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-lg text-zinc-200">{study.summary}</p>
          <Highlights items={study.highlights} />
          <Stack items={study.stack} />
        </div>

        <div ref={model}>
          <Model active={modelActive} />
        </div>
      </Card>
    </Reveal>
  )
}

function MoreWork({ work }) {
  const ref = useRef(null)
  const reached = useReached(ref)

  return (
    <Reveal>
      <Card className={`p-5 duration-700 sm:p-8 ${reached ? 'border-accent/40' : ''}`}>
        <div ref={ref} className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 id={work.id} className="scroll-mt-32 text-2xl font-bold text-white">
            {work.name}
          </h3>
          <span className="font-mono text-xs text-zinc-400">{work.period}</span>
        </div>
        <p className="text-sm text-accent/80">{work.kind}</p>
        <Highlights items={work.highlights} />
        <Stack items={work.stack} />
      </Card>
    </Reveal>
  )
}

export default function CaseStudies() {
  return (
    <Section id="work" wide line="right">
      <SectionHeading label="Featured work" icon={Sparkles} title="Production systems I built" />
      <Reveal>
        <p className="-mt-6 mb-8 max-w-3xl text-zinc-400">
          Client projects at EchoApps360. The code is private, so here is what I owned, the numbers behind it and small
          working models to try.
        </p>
      </Reveal>
      <div className="space-y-5">
        {caseStudies.map((s, i) => (
          <CaseStudy key={s.name} study={s} index={i} />
        ))}
        <MoreWork work={moreClientWork} />
      </div>
    </Section>
  )
}
