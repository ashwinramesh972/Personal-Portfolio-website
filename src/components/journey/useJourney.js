import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { stages } from '../../data/journey'
import { createWorld } from './world'
import { DESK, END, HILL, STOPS } from './world/route'
import { LEAVE } from './world/walker'

const PX = 62 // pixels of scrolling per metre of road
export const TRACK = END * PX

const MAX_PIXELS = 2e6
const CRUISE = 3.7 // metres per second between places
const CLIMB = 2 // and up the hill, a calm walk
const LAST = STOPS.length - 1
// Long enough to read the card
const pauseAt = (i) => (STOPS[i] === DESK ? 6.4 : 1.6 + stages[i].text.length / 42) // the screen plays for a while
const DAWN = '#e39a63'

// The card changes a little before the walker arrives.
const stageAt = (s) => {
  let i = 0
  STOPS.forEach((stop, k) => {
    if (s > (k === LAST ? HILL - 1 : stop - (stop === DESK ? 4 : 7))) i = k
  })
  return i
}

const fontsReady = () =>
  Promise.race([
    Promise.all(['800 64px Inter', '600 28px Inter', '500 27px "JetBrains Mono"'].map((font) => document.fonts.load(font))),
    new Promise((done) => setTimeout(done, 1500)),
  ]).catch(() => {})

// Runs the 3D walk. Scrolling moves the walker; Play scrolls for the visitor.
export function useJourney() {
  const calm = useReducedMotion()
  const host = useRef(null)
  const controls = useRef(null)
  const [stage, setStage] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [status, setStatus] = useState('loading') // loading, ready, or flat when 3D is not possible

  useEffect(() => {
    let world
    let raf = 0
    let stopped = false
    let shown = 0
    // Sharp enough for the eye, without asking a small graphics chip for four million pixels
    let ratio = Math.min(window.devicePixelRatio || 1, 1.75, Math.max(1, Math.sqrt(MAX_PIXELS / (window.innerWidth * window.innerHeight))))
    // Starts below zero: the first frames are slow on every device and say nothing about it
    const speed = { frames: -70, total: 0 }
    const auto = { on: false, at: 0, hold: 0, next: 1 }
    const canvas = document.createElement('canvas')
    canvas.className = 'block h-full w-full'
    canvas.setAttribute('aria-hidden', 'true')

    const scrolled = () => Math.min(END, Math.max(0, window.scrollY / PX))
    const scrollToRoad = (s) => window.scrollTo({ top: s * PX, behavior: 'instant' })

    const play = (on) => {
      if (on && calm) return
      auto.on = on
      if (on) {
        auto.at = scrolled() > END - 0.5 ? 0 : scrolled()
        const next = STOPS.findIndex((stop) => stop > auto.at + 0.3)
        auto.next = next === -1 ? LAST : next
        auto.hold = auto.at === 0 ? 0.9 : 0
      }
      setPlaying(on)
    }

    const drive = (dt) => {
      if (auto.hold > 0) {
        auto.hold -= dt
        return
      }
      // The flight into the screen takes its own time. Wait for it, then go on from the hill.
      if (auto.at > DESK + LEAVE && auto.at < HILL) {
        if (world.state.s >= HILL && world.state.fade < 0.5) auto.at = HILL
        return
      }
      const gap = STOPS[auto.next] - auto.at
      auto.at += Math.min(gap, Math.min(auto.at >= HILL ? CLIMB : CRUISE, 0.5 + gap * 0.9) * dt)
      scrollToRoad(auto.at)
      if (gap > 0.02) return
      auto.hold = pauseAt(auto.next)
      if (auto.next === LAST) play(false)
      else auto.next += 1
    }

    const resize = () => world.resize(window.innerWidth, canvas.clientHeight || window.innerHeight, ratio)

    // Slow device: draw fewer pixels instead of dropping frames.
    const keepSmooth = (ms) => {
      if (document.hidden || ms > 250) return
      speed.frames += 1
      if (speed.frames <= 0) return
      speed.total += ms
      if (speed.frames < 40) return
      const average = speed.total / speed.frames
      speed.frames = 0
      speed.total = 0
      if (average > 21 && ratio > 0.6) {
        ratio = Math.max(0.6, ratio * 0.8)
        resize()
      }
    }

    let last = 0
    const loop = (now) => {
      const ms = last ? now - last : 16
      last = now
      const dt = Math.min(0.05, ms / 1000)
      if (auto.on) drive(dt)
      const goal = auto.on ? auto.at : scrolled()
      const current = stageAt(calm ? goal : world.state.s)
      if (calm) {
        // Reduced motion: one still picture per place, no camera flight
        world.frame(STOPS[current], dt, { still: true })
      } else {
        world.frame(goal, dt)
        canvas.style.opacity = 1 - world.state.fade
        host.current.style.backgroundColor = world.state.dawn && world.state.fade > 0 ? DAWN : ''
        keepSmooth(ms)
      }
      if (current !== shown) {
        shown = current
        setStage(current)
      }
      if (!calm) raf = requestAnimationFrame(loop)
    }

    const redraw = () => {
      if (!world) return
      resize()
      if (calm) loop(0)
    }
    const onScroll = () => calm && world && loop(0)
    // The visitor always wins over autoplay.
    const takeOver = () => auto.on && play(false)
    const onKey = (e) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) takeOver()
    }
    const onPointer = (e) => {
      if (e.pointerType === 'mouse') world?.point((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    }
    const onLost = () => {
      if (stopped) return
      cancelAnimationFrame(raf)
      setPlaying(false)
      setStatus('flat')
    }

    controls.current = {
      play,
      goTo(i) {
        takeOver()
        scrollToRoad(STOPS[i])
      },
    }

    fontsReady().then(() => {
      if (stopped) return
      host.current.append(canvas)
      try {
        world = createWorld(canvas)
      } catch (error) {
        console.error('The 3D journey could not start', error)
      }
      if (!world) {
        setStatus('flat')
        return
      }
      resize()
      setStatus('ready')
      if (calm) loop(0)
      else {
        raf = requestAnimationFrame(loop)
        if (window.scrollY < 40) play(true)
      }
    })

    canvas.addEventListener('webglcontextlost', onLost)
    window.addEventListener('resize', redraw)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', takeOver, { passive: true })
    window.addEventListener('touchmove', takeOver, { passive: true })
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      canvas.removeEventListener('webglcontextlost', onLost)
      window.removeEventListener('resize', redraw)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', takeOver)
      window.removeEventListener('touchmove', takeOver)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointermove', onPointer)
      world?.destroy()
      canvas.remove()
    }
  }, [calm])

  return {
    host,
    stage,
    playing,
    status,
    calm,
    play: (on) => controls.current?.play(on),
    goTo: (i) => controls.current?.goTo(i),
  }
}
