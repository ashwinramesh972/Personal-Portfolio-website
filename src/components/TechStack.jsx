import { Cpu } from 'lucide-react'
import { skillGroups } from '../data/skills'
import { Section, SectionHeading, Chip, Reveal } from './ui'

export default function TechStack() {
  return (
    <Section id="stack" className="pt-0 sm:pt-4">
      <SectionHeading label="Tech stack" icon={Cpu} title="What I work with" />
      <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {skillGroups.map((group, i) => (
          <Reveal key={group.title} delay={i * 0.05}>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-500">{group.title}</h3>
            <div className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <Chip key={item.name} icon={item.icon}>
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
