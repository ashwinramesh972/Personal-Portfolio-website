import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Crown, ShieldCheck, ShieldX } from 'lucide-react'
import { SiStripe } from 'react-icons/si'
import { billingModel as text } from '../../data/models'
import ModelPanel, { modelButton } from './ModelPanel'

const EASE = [0.65, 0, 0.35, 1]
// Where the event is on the track, in percent.
const POSITION = { sent: 0, gate: 50, done: 100, bounced: 14 }

function Node({ on, bad, children }) {
  return (
    <span
      className={`relative z-10 grid h-12 w-12 place-items-center rounded-xl border transition-colors duration-300 ${
        bad ? 'border-rose-400 bg-rose-950 text-rose-300' : on ? 'border-accent bg-accent text-black' : 'border-white/15 bg-zinc-950 text-zinc-400'
      }`}
    >
      {children}
    </span>
  )
}

// A payment event travels to a gate that checks its signature. Real events switch the
// plan on, fake ones bounce off and change nothing.
export default function BillingModel({ active }) {
  const reduced = useReducedMotion()
  const runId = useRef(0)
  const [event, setEvent] = useState({ step: 'idle', real: true })

  const send = useCallback(
    async (real) => {
      const id = ++runId.current
      const steps = reduced
        ? [[real ? 'done' : 'bounced', 0]]
        : [['sent', 80], ['gate', 1150], [real ? 'done' : 'bounced', 0]]
      for (const [step, time] of steps) {
        setEvent({ step, real })
        await new Promise((done) => setTimeout(done, time))
        if (id !== runId.current) return
      }
    },
    [reduced],
  )

  useEffect(() => {
    if (active) send(true)
  }, [active, send])
  useEffect(() => () => void runId.current++, [])

  const { step, real } = event
  const message = { idle: text.start, sent: text.checking, gate: text.checking, done: text.accepted, bounced: text.rejected }[step]

  return (
    <ModelPanel title={text.title} message={message}>
      <div className="relative mt-4 flex items-center justify-between" aria-hidden="true">
        <span className="absolute inset-x-6 top-1/2 h-0.5 -translate-y-1/2 bg-white/15" />
        <span className="absolute inset-x-6 top-1/2">
          <motion.span
            className={`absolute -ml-2 -mt-2 h-4 w-4 rounded-full ${real ? 'bg-accent' : 'bg-rose-400'}`}
            initial={false}
            animate={{ left: `${POSITION[step] ?? 0}%`, opacity: step === 'idle' ? 0 : 1 }}
            transition={{ duration: step === 'sent' ? 0 : step === 'bounced' ? 0.5 : 0.75, ease: step === 'bounced' ? [0.22, 1, 0.36, 1] : EASE }}
          />
        </span>
        <Node>
          <SiStripe className="h-5 w-5" />
        </Node>
        <Node on={step === 'done'} bad={step === 'bounced'}>
          {step === 'bounced' ? <ShieldX className="h-6 w-6" /> : <ShieldCheck className="h-6 w-6" />}
        </Node>
        <Node on={step === 'done'}>
          <Crown className="h-6 w-6" />
        </Node>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => send(true)} className={modelButton}>
          {text.real}
        </button>
        <button type="button" onClick={() => send(false)} className={modelButton}>
          {text.fake}
        </button>
      </div>
    </ModelPanel>
  )
}
