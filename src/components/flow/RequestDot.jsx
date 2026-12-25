import { useEffect, useRef } from 'react'
import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion'

const HOP = 0.55

// One request in the diagram. It travels along `path` (node ids) and waits at the last one.
// Request A docks on the top edge of a node and B on the bottom edge, so both stay readable
// when they meet at the same node.
export default function RequestDot({ name, path, note, waiting, box, run }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const opacity = useMotionValue(0)
  const placed = useRef(false)
  const still = useReducedMotion()
  const top = name === 'A'
  const key = path.join()

  useEffect(() => {
    const spots = () =>
      key.split(',').map((id) => {
        const area = box.current.getBoundingClientRect()
        const node = box.current.querySelector(`[data-node="${id}"]`).getBoundingClientRect()
        return { x: node.right - area.left - 8, y: (top ? node.top : node.bottom) - area.top }
      })
    const settle = () => {
      const last = spots().at(-1)
      x.set(last.x)
      y.set(last.y)
    }

    const route = spots()
    const moves = []
    if (still || route.length < 2) {
      settle()
    } else {
      if (!placed.current) {
        x.set(route[0].x)
        y.set(route[0].y)
      }
      const options = { duration: HOP * (route.length - 1), ease: 'easeInOut' }
      moves.push(animate(x, route.map((p) => p.x), options), animate(y, route.map((p) => p.y), options))
    }
    placed.current = true
    moves.push(animate(opacity, 1, { duration: 0.2 }))

    // Nodes move when the page changes width, so the dot follows them.
    const observer = new ResizeObserver(() => moves.every((m) => m.time >= m.duration) && settle())
    observer.observe(box.current)
    return () => {
      observer.disconnect()
      moves.forEach((m) => m.stop())
    }
  }, [key, run, still, top, box, x, y, opacity])

  return (
    <motion.div style={{ x, y, opacity }} className="pointer-events-none absolute left-0 top-0 z-10" aria-hidden="true">
      <span
        className={`absolute right-0 top-0 flex h-6 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-xs font-bold ${
          waiting ? 'bg-amber-300 text-black' : top ? 'bg-accent text-black' : 'bg-white text-black'
        }`}
      >
        {name}
        {note && <span className="font-semibold">{note}</span>}
      </span>
    </motion.div>
  )
}
