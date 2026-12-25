import { useRef } from 'react'
import { ArrowUpRight, BellRing, BookOpen, FolderGit2 } from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import { projects } from '../data/projects'
import { Link } from '../hooks/useRoute'
import { useReached } from '../hooks/useReached'
import { Section, SectionHeading, Chip, Card, Reveal } from './ui'

function ProjectCard({ project, index }) {
  const ref = useRef(null)
  const reached = useReached(ref)

  return (
    <Reveal delay={index * 0.08} className="h-full">
      <Card className="group flex h-full flex-col overflow-hidden">
        <div ref={ref} className="aspect-[16/10] overflow-hidden border-b border-white/10 bg-zinc-900">
          {project.image ? (
            <img
              src={project.image}
              alt={project.imageAlt}
              loading="lazy"
              className={`h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.02] motion-reduce:transition-none ${
                // The screen is off until the travelling request reaches it.
                reached ? '' : 'brightness-[0.3] grayscale motion-reduce:filter-none'
              }`}
            />
          ) : (
            <div className="grid h-full place-items-center bg-[radial-gradient(circle_at_50%_40%,rgb(20_184_166/0.18),transparent_60%)]">
              {(() => { const Icon = project.icon || BellRing; return <Icon className="h-14 w-14 text-accent/70" aria-hidden /> })()}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="flex flex-wrap items-center gap-2 text-xl font-bold text-white">
                {project.name}
                {project.status && (
                  <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                    {project.status}
                  </span>
                )}
              </h3>
              <p className="text-sm text-accent/80">{project.tagline}</p>
            </div>
            {(project.live || project.github) && (
              <a
                href={project.live || project.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold text-white transition hover:border-accent/60 hover:text-accent"
              >
                {project.live ? 'Open the app' : 'View code'} <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-400">{project.description}</p>
          {project.caseStudy && (
            <Link
              to={`/projects/${project.caseStudy}`}
              className="mt-3 inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
            >
              <BookOpen className="h-4 w-4" /> Read the case study
            </Link>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-1.5">
            {project.stack.map((s) => (
              <Chip key={s}>{s}</Chip>
            ))}
            {/* Without a live app, the button at the top already opens the code. */}
            {project.live && project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.name} source on GitHub`}
                className="-m-2 ml-auto p-3 text-zinc-400 hover:text-white"
              >
                <SiGithub className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </Card>
    </Reveal>
  )
}

export default function Projects() {
  return (
    <Section id="projects" line="left">
      <SectionHeading label="Personal projects" icon={FolderGit2} title="Built on my own time" />
      <div className="grid gap-5 md:grid-cols-2">
        {projects.map((p, i) => (
          <ProjectCard key={p.name} project={p} index={i} />
        ))}
      </div>
    </Section>
  )
}
