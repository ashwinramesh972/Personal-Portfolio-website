import { useEffect } from 'react'
import {
  ArrowLeft, ArrowUpRight, ArrowDown, CheckCircle2, XCircle,
  Compass, Network, Workflow, GitBranch, Bug, Layers, BookOpen, SearchX,
} from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import { projectDetails } from '../data/projectDetails'
import { profile } from '../data/profile'
import { Link } from '../hooks/useRoute'
import { Chip, Card, Reveal, SectionLabel } from './ui'
import { Footer } from './Contact'

function BackBar() {
  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-3">
      <nav className="flex items-center gap-1 rounded-full border border-white/10 bg-black/50 p-1.5 shadow-lg shadow-black/40 backdrop-blur-md">
        <Link
          to="/#projects"
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium text-zinc-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> All projects
        </Link>
        <a
          href={profile.resume}
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-black hover:bg-accent/85"
        >
          Resume
        </a>
      </nav>
    </header>
  )
}

function Block({ label, icon, title, children }) {
  return (
    <Reveal className="mt-16">
      <SectionLabel icon={icon}>{label}</SectionLabel>
      {title && <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h2>}
      <div className="mt-5">{children}</div>
    </Reveal>
  )
}

function Architecture({ layers, caption }) {
  return (
    <Card className="p-5 sm:p-8">
      <div className="flex flex-col items-center gap-2">
        {layers.map((row, i) => (
          <div key={i} className="flex w-full flex-col items-center gap-2">
            {i > 0 && <ArrowDown className="h-4 w-4 text-zinc-600" aria-hidden />}
            <div className={`grid w-full gap-3 ${row.length === 1 ? 'max-w-sm' : row.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
              {row.map((node) => (
                <div
                  key={node.label + node.note}
                  className={`rounded-xl border px-4 py-3 text-center ${
                    node.muted ? 'border-dashed border-white/15 bg-transparent' : 'border-accent/25 bg-accent/[0.06]'
                  }`}
                >
                  <p className={`text-sm font-semibold ${node.muted ? 'text-zinc-400' : 'text-white'}`}>{node.label}</p>
                  <p className="mt-0.5 text-xs text-zinc-400">{node.note}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {caption && <p className="mt-6 text-sm leading-relaxed text-zinc-400">{caption}</p>}
    </Card>
  )
}

function NotFound() {
  return (
    <main className="mx-auto flex min-h-svh max-w-3xl flex-col items-center justify-center px-5 text-center">
      <SectionLabel icon={SearchX}>404</SectionLabel>
      <h1 className="mt-2 text-3xl font-bold text-white">Project not found</h1>
      <Link to="/#projects" className="mt-6 text-accent hover:underline">
        Back to all projects
      </Link>
    </main>
  )
}

export default function CaseStudyPage({ slug }) {
  const p = projectDetails[slug]

  useEffect(() => {
    document.title = p ? `${p.name} — Case study · ${profile.name}` : `Not found · ${profile.name}`
    return () => {
      document.title = `${profile.name} — Software Developer (Python · Flask)`
    }
  }, [p])

  if (!p) return <NotFound />

  return (
    <>
      <BackBar />
      <main className="mx-auto w-full max-w-4xl px-5 pb-16 pt-28 sm:pt-32">
        {/* Title */}
        <Reveal>
          <SectionLabel icon={BookOpen}>Case study</SectionLabel>
          <h1 className="mt-3 flex flex-wrap items-center gap-3 text-4xl font-black tracking-tight text-white sm:text-6xl">
            {p.name}
            {p.status && (
              <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-sm font-semibold tracking-normal text-amber-300">
                {p.status}
              </span>
            )}
          </h1>
          <p className="mt-2 text-lg text-accent/90">{p.tagline}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {p.live && (
              <a
                href={p.live}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-zinc-200"
              >
                Open the live app <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
            {p.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:border-white/50"
              >
                <SiGithub className="h-4 w-4" /> {l.label}
              </a>
            ))}
          </div>
        </Reveal>

        {/* Preview + summary */}
        <Reveal className="mt-10">
          <Card className="overflow-hidden">
            <img src={p.image} alt={p.imageAlt} className="w-full" />
          </Card>
          <p className="mt-8 text-lg leading-relaxed text-zinc-300">{p.summary}</p>
        </Reveal>

        {/* Numbers */}
        <Reveal className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {p.stats.map((s) => (
            <Card key={s.label} className="p-5">
              <p className="bg-gradient-to-br from-accent to-emerald-400 bg-clip-text text-3xl font-black text-transparent">
                {s.value}
              </p>
              <p className="mt-1 text-xs leading-snug text-zinc-400">{s.label}</p>
            </Card>
          ))}
        </Reveal>

        {p.why && (
          <Block label="Approach" icon={Compass} title={p.why.title}>
            <ul className="space-y-3 text-zinc-300">
              {p.why.points.map((pt) => (
                <li key={pt} className="flex gap-3 leading-relaxed">
                  <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  {pt}
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] p-4 text-sm leading-relaxed text-zinc-300">
              <span className="font-semibold text-amber-300">The trade-off: </span>
              {p.why.tradeoff}
            </p>
          </Block>
        )}

        <Block label="Architecture" icon={Network} title="How it fits together">
          <Architecture {...p.architecture} />
        </Block>

        <Block label="Flow" icon={Workflow} title={p.flow.title}>
          <ol className="space-y-3">
            {p.flow.steps.map((step, i) => (
              <li key={step} className="flex gap-4">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-accent/40 font-mono text-xs text-accent">
                  {i + 1}
                </span>
                <p className="pt-0.5 leading-relaxed text-zinc-300">{step}</p>
              </li>
            ))}
          </ol>
        </Block>

        <Block label="Decisions" icon={GitBranch} title="Key technical decisions">
          <div className="grid gap-4">
            {p.decisions.map((d) => (
              <Card key={d.decision} className="p-5 sm:p-6">
                <p className="flex items-start gap-2 font-semibold text-white">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {d.decision}
                </p>
                <p className="mt-1.5 flex items-start gap-2 text-sm text-zinc-500">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" /> Instead of: {d.rejected}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300">{d.why}</p>
              </Card>
            ))}
          </div>
        </Block>

        <Block label="Problems" icon={Bug} title="Hard problems and fixes">
          <div className="grid gap-4 sm:grid-cols-2">
            {p.problems.map((pr) => (
              <Card key={pr.title} className="p-5 sm:p-6">
                <p className="font-semibold text-white">{pr.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{pr.text}</p>
              </Card>
            ))}
          </div>
        </Block>

        <Block label="Stack" icon={Layers} title="Built with">
          <div className="flex flex-wrap gap-2">
            {p.stack.map((s) => (
              <Chip key={s}>{s}</Chip>
            ))}
          </div>
          <p className="mt-8 text-sm font-semibold uppercase tracking-wider text-zinc-500">What’s next</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {p.next.map((n) => (
              <li key={n} className="rounded-full border border-dashed border-white/15 px-3 py-1 text-sm text-zinc-400">
                {n}
              </li>
            ))}
          </ul>
        </Block>

        <Reveal className="mt-16 flex justify-center">
          <Link
            to="/#projects"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:border-white/50"
          >
            <ArrowLeft className="h-4 w-4" /> Back to all projects
          </Link>
        </Reveal>
      </main>
      <Footer />
    </>
  )
}
