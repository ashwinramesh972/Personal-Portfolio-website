import { useCallback, useEffect, useRef, useState } from 'react'

// Long enough to read the step before the next one starts.
const readingTime = (text) => 1100 + text.length * 32

// Which step of a request flow is showing, and whether it moves on by itself.
// `step` is -1 before the first run. `run` changes on every (re)start of a step.
export function useFlow(steps) {
  const [state, setState] = useState({ step: -1, playing: false, run: 0 })
  const started = useRef(false)

  const play = useCallback(() => {
    started.current = true
    setState((s) => ({ step: 0, playing: true, run: s.run + 1 }))
  }, [])

  // For the automatic first run: does nothing once the visitor has taken over.
  const playOnce = useCallback(() => {
    if (!started.current) play()
  }, [play])

  const show = useCallback((step) => {
    started.current = true
    setState((s) => ({ step, playing: false, run: s.run + 1 }))
  }, [])

  const { step, playing } = state
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(
      () => setState((s) => (s.step + 1 < steps.length ? { ...s, step: s.step + 1 } : { ...s, playing: false })),
      readingTime(steps[step].text),
    )
    return () => clearTimeout(timer)
  }, [playing, step, steps])

  return { ...state, play, playOnce, show }
}
