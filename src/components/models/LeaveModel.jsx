import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { leaveModel as text } from '../../data/models'
import ModelPanel from './ModelPanel'

const days = Array.from({ length: 14 }, (_, i) => i)
const isWeekend = (day) => day % 7 >= 5
const isFree = (day) => isWeekend(day) || day === text.holiday
// Each tap moves a working day to the next state: full day, half day, no leave.
const NEXT = { 0: 1, 1: 0.5, 0.5: 0 }
const MESSAGE = { 1: text.full, 0.5: text.half, 0: text.revoked }

// Two sample weeks. Weekends and the public holiday never cost any leave.
export default function LeaveModel({ active }) {
  const reduced = useReducedMotion()
  const touched = useRef(false)
  const [leave, setLeave] = useState({})
  const [message, setMessage] = useState(text.start)
  const balance = text.balance - Object.values(leave).reduce((sum, part) => sum + part, 0)

  useEffect(() => {
    if (!active) return
    const timers = text.example.map((day, i) =>
      setTimeout(
        () => {
          if (touched.current) return
          setLeave((old) => ({ ...old, [day]: 1 }))
          if (i === text.example.length - 1) setMessage(text.exampleText)
        },
        reduced ? 0 : 500 + i * 450,
      ),
    )
    return () => timers.forEach(clearTimeout)
  }, [active, reduced])

  const tap = useCallback(
    (day) => {
      touched.current = true
      if (isFree(day)) {
        setMessage(isWeekend(day) ? text.weekend : text.publicHoliday)
        return
      }
      const part = NEXT[leave[day] ?? 0]
      setLeave({ ...leave, [day]: part })
      setMessage(MESSAGE[part])
    },
    [leave],
  )

  return (
    <ModelPanel title={text.title} message={message}>
      <p className="mt-2 flex items-baseline gap-2 text-sm text-zinc-400">
        <span className="relative inline-flex h-9 min-w-[3.4rem] overflow-hidden text-3xl font-black tabular-nums text-accent">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={balance}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {balance}
            </motion.span>
          </AnimatePresence>
        </span>
        days of leave left
      </p>
      <div className="mt-3 grid grid-cols-7 gap-1">
        {text.weekdays.map((name) => (
          <span key={name} className="text-center text-xs text-zinc-400" aria-hidden="true">
            {name[0]}
          </span>
        ))}
        {days.map((day) => {
          const part = leave[day] ?? 0
          const label = `${text.weekdays[day % 7]} ${day + 1}: ${
            isWeekend(day) ? 'weekend' : day === text.holiday ? 'public holiday' : part === 1 ? 'full day' : part ? 'half day' : 'working'
          }`
          return (
            <button
              key={day}
              type="button"
              aria-label={label}
              onClick={() => tap(day)}
              className={`relative h-11 overflow-hidden rounded-md border text-sm font-medium tabular-nums transition active:scale-95 ${
                day === text.holiday
                  ? 'border-amber-300/50 text-amber-200'
                  : isWeekend(day)
                    ? 'border-transparent bg-white/[0.03] text-zinc-400'
                    : 'border-white/15 text-zinc-100 hover:border-accent/60'
              }`}
            >
              <span
                className="absolute inset-0 origin-bottom bg-accent transition-transform duration-300"
                style={{ transform: `scaleY(${part})` }}
              />
              <span className={`relative ${part === 1 ? 'text-black' : ''}`}>{day + 1}</span>
            </button>
          )
        })}
      </div>
    </ModelPanel>
  )
}
