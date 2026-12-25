import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { REQUEST_HEIGHT } from '../hooks/useReached'

const GUTTER = 36

// Position of an element inside the page content, ignoring any running transform.
function placeIn(root, el) {
  let x = 0
  let y = 0
  for (let node = el; node && node !== root; node = node.offsetParent) {
    x += node.offsetLeft
    y += node.offsetTop
  }
  return { x, y, width: el.offsetWidth, height: el.offsetHeight }
}

// The stops of the line, top to bottom. Every element marked with data-line is one:
// start (hero), rail (the timeline), right / left (beside a section), end (contact).
function readStops(root) {
  const stops = []
  root.querySelectorAll('[data-line]').forEach((el) => {
    const { x, y, width, height } = placeIn(root, el)
    const kind = el.dataset.line
    const gutter = Math.min(GUTTER, Math.max(10, (root.clientWidth - width) / 2 - 10))
    if (kind === 'start') stops.push([x, y, y])
    if (kind === 'rail') {
      // Comes down beside the heading, then moves into the card to become the timeline.
      const content = placeIn(root, el.closest('section').firstElementChild)
      const side = Math.min(GUTTER, Math.max(10, (root.clientWidth - content.width) / 2 - 10))
      stops.push([content.x - side, content.y + 10, y - 46], [x + 20, y + 14, y + height - 8])
    }
    if (kind === 'left') stops.push([x - gutter, y + 10, y + height])
    if (kind === 'right') stops.push([x + width + gutter, y + 10, y + height])
    if (kind === 'end') stops.push([x + width / 2, y, y])
  })
  return stops
}

// A path that only ever moves down, so each height on the page has exactly one point.
function buildPath(stops) {
  let d = ''
  stops.forEach(([x, top, bottom], i) => {
    const last = stops[i - 1]
    if (!last) d += `M${x} ${top}`
    else {
      const middle = (last[2] + top) / 2
      d += `C${last[0]} ${middle} ${x} ${middle} ${x} ${top}`
    }
    d += `V${bottom}`
  })
  return d
}

function samplePath(d) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', d)
  const length = path.getTotalLength()
  const count = Math.ceil(length / 12)
  return Array.from({ length: count + 1 }, (_, i) => {
    const point = path.getPointAtLength((length * i) / count)
    return { x: point.x, y: point.y }
  })
}

function pointAt(samples, y) {
  let low = 0
  let high = samples.length - 1
  while (high - low > 1) {
    const middle = (low + high) >> 1
    if (samples[middle].y <= y) low = middle
    else high = middle
  }
  const a = samples[low]
  const b = samples[high]
  const t = b.y === a.y ? 1 : Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y)))
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}

function Path({ line, className }) {
  return (
    <svg width={line.width} height={line.height} className="absolute inset-0" fill="none" strokeWidth="2">
      <path d={line.d} className={className} />
    </svg>
  )
}

function Line({ line }) {
  const reduced = useReducedMotion()
  const { scrollY } = useScroll()
  const target = useTransform(scrollY, (y) => y + window.innerHeight * REQUEST_HEIGHT)
  const height = useSpring(target, { stiffness: 220, damping: 34, mass: 0.6 })
  const point = useTransform(height, (y) => pointAt(line.samples, y))
  const x = useTransform(point, (p) => p.x)
  const y = useTransform(point, (p) => p.y)
  // The lit line is uncovered by a mask that slides down while the line inside stays still.
  // Both only move, so the browser never redraws the page-long line while scrolling.
  const mask = useTransform(y, (v) => (reduced ? 0 : v - line.height))
  const inside = useTransform(mask, (v) => -v)
  const [atTop, setAtTop] = useState(true)
  useMotionValueEvent(scrollY, 'change', (value) => setAtTop(value < 40))

  return (
    <>
      <Path line={line} className="stroke-white/10" />
      <motion.div style={{ y: mask }} className="absolute inset-0 overflow-hidden will-change-transform">
        <motion.div style={{ y: inside }} className="absolute inset-0 will-change-transform">
          <Path line={line} className="stroke-accent/70" />
        </motion.div>
      </motion.div>
      {!reduced && (
        <motion.span
          style={{ x, y }}
          className="absolute left-0 top-0 -ml-1.5 -mt-1.5 h-3 w-3 rounded-full bg-white shadow-[0_0_14px_4px_rgb(94_234_212/0.7)]"
        >
          {/* A pulse that invites the visitor to scroll. */}
          {atTop && <span className="absolute inset-0 animate-ping rounded-full bg-accent" />}
        </motion.span>
      )}
    </>
  )
}

// The request sent from the hero. It follows the visitor's scroll through every section
// and arrives at the contact card. Decoration only, so it is hidden from screen readers.
export default function RequestLine() {
  const ref = useRef(null)
  const [line, setLine] = useState(null)

  useEffect(() => {
    const root = ref.current.parentElement
    const measure = () => {
      const d = buildPath(readStops(root))
      setLine((old) =>
        old?.d === d ? old : { d, samples: samplePath(d), width: root.clientWidth, height: root.clientHeight },
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {line && <Line line={line} />}
    </div>
  )
}
