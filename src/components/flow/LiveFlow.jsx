import { Fragment, useEffect, useRef } from 'react'
import { ArrowDown, Lock, Play, RotateCcw } from 'lucide-react'
import { useReachedOnScreen } from '../../hooks/useReached'
import { Card } from '../ui'
import RequestDot from './RequestDot'
import { useFlow } from './useFlow'

function Node({ node, busy, locked }) {
  const look = locked
    ? 'border-amber-300 bg-amber-300/10'
    : busy
      ? 'border-accent bg-accent/20'
      : node.muted
        ? 'border-dashed border-white/15'
        : 'border-accent/25 bg-accent/[0.06]'
  return (
    <div data-node={node.id} className={`flex flex-col justify-center rounded-xl border px-2 py-4 text-center transition-colors duration-300 sm:px-4 ${look}`}>
      <p className={`flex items-center justify-center gap-1.5 text-xs font-semibold sm:text-sm ${node.muted ? 'text-zinc-400' : 'text-white'}`}>
        {locked && <Lock className="h-3.5 w-3.5 text-amber-300" aria-hidden />}
        {node.label}
      </p>
      <p className="mt-0.5 hidden text-xs text-zinc-400 sm:block">{node.note}</p>
    </div>
  )
}

const COLUMNS = { 1: 'max-w-40 sm:max-w-sm', 2: 'grid-cols-2', 3: 'grid-cols-3' }

// The architecture diagram with real requests moving through it. Each step says where the
// requests go, and picking a step number plays just that one.
export default function LiveFlow({ layers, flow }) {
  const box = useRef(null)
  const { step, playing, run, play, playOnce, show } = useFlow(flow.steps)
  const onScreen = useReachedOnScreen(box)
  const current = flow.steps[step]
  const requests = current?.requests ?? []
  const shown = Math.max(step, 0)

  useEffect(() => {
    if (onScreen) playOnce()
  }, [onScreen, playOnce])

  const busy = new Set(requests.filter((r) => !r.waiting).map((r) => r.path.at(-1)))

  return (
    <Card className="p-4 sm:p-8">
      <div ref={box} className="relative flex flex-col items-center gap-3">
        {layers.map((row, i) => (
          <Fragment key={row[0].id}>
            {i > 0 && <ArrowDown className="h-4 w-4 text-zinc-600" aria-hidden />}
            <div className={`grid w-full gap-2 sm:gap-3 ${COLUMNS[row.length]}`}>
              {row.map((node) => (
                <Node key={node.id} node={node} busy={busy.has(node.id)} locked={current?.locked === node.id} />
              ))}
            </div>
          </Fragment>
        ))}
        {requests.map((r) => (
          <RequestDot key={r.name} {...r} box={box} run={run} />
        ))}
      </div>

      {/* Every step sits in the same grid cell, so the card keeps the height of the longest one. */}
      <div aria-live={playing ? 'off' : 'polite'} className="mt-7 grid text-zinc-200 sm:text-lg">
        {flow.steps.map((s, i) => (
          <p
            key={s.text}
            className={`col-start-1 row-start-1 leading-relaxed transition-opacity duration-300 ${
              i === shown ? '' : 'invisible opacity-0'
            }`}
          >
            {s.text}
          </p>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <button
          type="button"
          onClick={play}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-black transition hover:bg-accent/85 active:scale-[0.97]"
        >
          {step < 0 ? <Play className="h-4 w-4 fill-current" aria-hidden /> : <RotateCcw className="h-4 w-4" aria-hidden />}
          {step < 0 ? flow.run : flow.again}
        </button>
        <div className="flex gap-1.5">
          {flow.steps.map((s, i) => (
            <button
              key={s.text}
              type="button"
              aria-label={`Step ${i + 1} of ${flow.steps.length}`}
              aria-current={i === step ? 'step' : undefined}
              onClick={() => show(i)}
              className={`grid h-9 w-9 place-items-center rounded-full border font-mono text-xs transition-colors ${
                i === step ? 'border-accent bg-accent text-black' : 'border-white/15 text-zinc-300 hover:border-accent'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </Card>
  )
}
