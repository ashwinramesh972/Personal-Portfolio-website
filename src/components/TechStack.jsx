import { useState } from 'react'
import { Cpu } from 'lucide-react'
import { skillGroups } from '../data/skills'
import { stackPrompt, systems } from '../data/stackUse'
import { Section, SectionHeading, Chip, Reveal } from './ui'

export default function TechStack() {
  const [system, setSystem] = useState(null)
  const stateOf = (skill) => (system ? (system.skills.has(skill) ? 'lit' : 'dim') : undefined)

  return (
    <Section id="stack" className="pt-0 sm:pt-4" line="right">
      <SectionHeading label="Tech stack" icon={Cpu} title="What I work with" />

      <Reveal className="-mt-4 mb-10">
        <p id="stack-prompt" className="text-zinc-400">
          {stackPrompt}
        </p>
        <div role="group" aria-labelledby="stack-prompt" className="mt-3 flex flex-wrap gap-2">
          {systems.map((s) => {
            const chosen = s === system
            return (
              <button
                key={s.name}
                type="button"
                aria-pressed={chosen}
                onClick={() => setSystem(chosen ? null : s)}
                className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition active:scale-[0.97] ${
                  chosen ? 'border-white bg-white text-black' : 'border-white/20 text-zinc-200 hover:border-white/50'
                }`}
              >
                {s.name}
              </button>
            )
          })}
        </div>
      </Reveal>

      <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {skillGroups.map((group, i) => (
          <Reveal key={group.title} delay={i * 0.05}>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-400">{group.title}</h3>
            <div className="flex flex-wrap gap-2">
              {group.items.map((item, n) => (
                <Chip
                  key={item.name}
                  icon={item.icon}
                  state={stateOf(item.name)}
                  // The light runs through the list instead of switching on all at once.
                  style={{ transitionDelay: `${(i * 3 + n) * 25}ms` }}
                >
                  {item.name}
                </Chip>
              ))}
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
