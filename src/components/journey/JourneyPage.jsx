import { useEffect } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { stages } from '../../data/journey'
import { profile } from '../../data/profile'
import { Link } from '../../hooks/useRoute'
import { TRACK, useJourney } from './useJourney'

const LAST = stages.length - 1

function TopBar() {
  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-3 sideways:top-3 sideways:justify-end">
      <nav className="flex items-center gap-1 rounded-full border border-white/10 bg-ink/80 p-1.5 shadow-lg shadow-black/40">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium text-zinc-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to portfolio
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

function StageText({ stage, first, last, hidden }) {
  const Title = first ? 'h1' : 'h2'
  return (
    <>
      <p className="font-mono text-xs text-accent sm:text-sm">{stage.when}</p>
      <Title className="mt-1 text-2xl font-extrabold tracking-tight text-white max-[360px]:text-xl sm:mt-2 sm:text-3xl xl:text-4xl sideways:mt-1 sideways:text-xl">{stage.title}</Title>
      <p className="mt-2 text-sm leading-relaxed text-zinc-200 max-[360px]:text-[13px] max-[360px]:leading-snug xl:text-base sideways:mt-1 sideways:text-[13px] sideways:leading-snug">{stage.text}</p>
      {last && (
        <>
          <p className="mt-3 border-t border-white/10 pt-3 text-sm font-semibold leading-relaxed text-accent max-[360px]:mt-2 max-[360px]:pt-2 max-[360px]:text-[13px] max-[360px]:leading-snug sideways:mt-2 sideways:pt-2 sideways:text-[13px] sideways:leading-snug">
            {stage.closing}
          </p>
          {/* `invisible` also keeps the links out of the tab order until this card shows */}
          <div className={`mt-4 flex flex-wrap gap-2 max-[360px]:mt-3 sideways:mt-3 ${hidden ? 'invisible' : ''}`}>
            <Link to="/#contact" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-zinc-200 max-[360px]:px-3 max-[360px]:text-[13px] sm:max-xl:px-3 sm:max-xl:text-[13px] sideways:px-3 sideways:text-[13px]">
              Contact me
            </Link>
            <Link
              to="/#work"
              className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white hover:border-white/50 max-[360px]:px-3 max-[360px]:text-[13px] sm:max-xl:px-3 sm:max-xl:text-[13px] sideways:px-3 sideways:text-[13px]"
            >
              See my client work
            </Link>
          </div>
        </>
      )}
    </>
  )
}

function Dock({ stage, playing, calm, play, goTo }) {
  const ended = stage === LAST && !playing
  const Icon = playing ? Pause : Play
  return (
    <div className="fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-2 sideways:bottom-3 sideways:justify-end">
      <div className="flex items-center rounded-full border border-white/10 bg-ink/85 p-1.5 shadow-lg shadow-black/40">
        {!calm && (
          <button
            type="button"
            onClick={() => play(!playing)}
            className="mr-1 inline-flex h-10 items-center gap-1.5 rounded-full bg-accent px-3.5 text-sm font-semibold text-black hover:bg-accent/85"
          >
            <Icon className="h-4 w-4 fill-current" aria-hidden />
            {playing ? 'Pause' : ended ? 'Again' : 'Play'}
          </button>
        )}
        <ol className="flex items-center">
          {stages.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Go to ${s.short}`}
                aria-current={i === stage ? 'step' : undefined}
                className={`flex h-10 min-w-8 items-center justify-center gap-2 rounded-full px-2 text-sm font-medium transition-colors max-[360px]:min-w-7 md:px-2.5 lg:px-3 ${
                  i === stage ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full border border-accent ${i <= stage ? 'bg-accent' : ''}`}
                  aria-hidden
                />
                <span className="hidden md:inline sideways:hidden">{s.short}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

// Shown when the browser cannot draw 3D: the same story as a plain list.
function PlainStory() {
  return (
    <main className="mx-auto max-w-2xl space-y-12 px-5 pb-24 pt-28">
      {stages.map((s, i) => (
        <section key={s.id}>
          <StageText stage={s} first={i === 0} last={i === LAST} />
        </section>
      ))}
    </main>
  )
}

export default function JourneyPage() {
  const { host, stage, playing, status, calm, play, goTo } = useJourney()

  useEffect(() => {
    const before = document.title
    document.title = `Journey — ${profile.name}`
    return () => {
      document.title = before
    }
  }, [])

  // Left and right arrows step from place to place.
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const next = stage + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0)
      if (next === stage || !stages[next]) return
      e.preventDefault()
      goTo(next)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stage, goTo])

  if (status === 'flat') {
    return (
      <>
        <TopBar />
        <PlainStory />
      </>
    )
  }

  return (
    <>
      <TopBar />
      <div ref={host} className={`fixed inset-0 bg-ink transition-opacity duration-700 ${status === 'ready' ? '' : 'opacity-0'}`} />
      <main style={{ height: `calc(${TRACK}px + 100lvh)` }}>
        <div className="pointer-events-none fixed inset-x-3 top-[4.75rem] z-30 grid sm:inset-x-auto sm:left-[max(1.25rem,calc(50%-38rem))] sm:top-24 sm:w-[19rem] xl:w-[25rem] sideways:inset-x-auto sideways:left-3 sideways:top-3 sideways:w-[17.5rem]">
          {stages.map((s, i) => {
            const on = i === stage
            return (
              <section
                key={s.id}
                className={`col-start-1 row-start-1 self-start rounded-2xl border border-white/10 bg-ink/90 p-4 transition duration-300 max-[360px]:p-3 sm:p-5 xl:p-6 sideways:p-3 ${
                  on ? 'pointer-events-auto' : `opacity-0 ${i < stage ? '-translate-y-2' : 'translate-y-2'}`
                }`}
              >
                <StageText stage={s} first={i === 0} last={i === LAST} hidden={!on} />
                {i === 0 && (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-zinc-400">
                    {calm ? 'Scroll or pick a place below' : 'Scroll to walk with me'}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </p>
                )}
              </section>
            )
          })}
        </div>
      </main>
      <Dock stage={stage} playing={playing} calm={calm} play={play} goTo={goTo} />
    </>
  )
}
