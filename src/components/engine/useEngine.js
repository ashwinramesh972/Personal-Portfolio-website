import { useCallback, useEffect, useRef, useState } from 'react'
import { animate, useMotionValue, useReducedMotion } from 'framer-motion'
import { engine } from '../../data/engine'

const STAGE_TIME = 420
const IDLE_SPEED = 14
const FULL_SPEED = 210

const idle = { phase: 'idle', stage: -1, client: null }

// Runs one request through the engine. `speed` is in degrees per second. Starting a new
// request, or going back, cancels the one in progress.
export function useEngine() {
  const reduced = useReducedMotion()
  const speed = useMotionValue(0)
  const runId = useRef(0)
  const [state, setState] = useState(idle)

  // The engine starts by itself on arrival, then settles into a slow idle.
  useEffect(() => {
    if (reduced) return
    const controls = animate(speed, [0, FULL_SPEED, IDLE_SPEED], { duration: 2.6, times: [0, 0.3, 1], ease: 'easeInOut' })
    return () => controls.stop()
  }, [speed, reduced])

  useEffect(() => () => void runId.current++, [])

  const ask = useCallback(
    async (client) => {
      const id = ++runId.current
      if (!reduced) {
        animate(speed, FULL_SPEED, { duration: 0.35, ease: 'easeOut' })
        for (let stage = 0; stage < engine.stages.length; stage++) {
          setState({ phase: 'running', stage, client })
          await new Promise((done) => setTimeout(done, STAGE_TIME))
          if (id !== runId.current) return
        }
        animate(speed, IDLE_SPEED, { duration: 2.2, ease: 'easeOut' })
      }
      setState({ phase: 'answer', stage: -1, client })
    },
    [reduced, speed],
  )

  const reset = useCallback(() => {
    runId.current++
    if (!reduced) animate(speed, IDLE_SPEED, { duration: 1 })
    setState(idle)
  }, [reduced, speed])

  return { ...state, speed, ask, reset }
}
