import { useRef } from 'react'
import { motion, useAnimationFrame, useInView } from 'framer-motion'
import { Database, Scale, ShieldCheck, Signpost } from 'lucide-react'
import { gears, stageGears, VIEW } from './gears'

const ICONS = [Signpost, ShieldCheck, Scale, Database]
const EASE = [0.65, 0, 0.35, 1]

const turn = (gear, angle) => `rotate(${(angle * gear.ratio + (gear.start * 180) / Math.PI).toFixed(2)})`

function Gear({ gear, lit, on }) {
  const Icon = ICONS[gear.stage]
  const hub = gear.r * 0.42
  return (
    <g transform={`translate(${gear.x} ${gear.y})`}>
      <g data-gear transform={turn(gear, 0)}>
        <path
          d={gear.path}
          strokeWidth="1.5"
          strokeLinejoin="round"
          className={`transition-[fill,stroke] duration-300 ${
            lit ? 'fill-[#0f5b50] stroke-accent' : on ? 'fill-[#0a2a26] stroke-accent/60' : 'fill-[#07100f] stroke-accent/30'
          }`}
        />
        {/* Holes, so that the turning is easy to see. */}
        {[0, 72, 144, 216, 288].map((a) => (
          <circle
            key={a}
            r={gear.r * 0.11}
            cx={gear.r * 0.66 * Math.cos((a * Math.PI) / 180)}
            cy={gear.r * 0.66 * Math.sin((a * Math.PI) / 180)}
            className="fill-ink"
          />
        ))}
      </g>
      {Icon && (
        <>
          <circle r={hub} className={`transition-[fill] duration-200 ${lit ? 'fill-accent' : 'fill-ink'}`} />
          <Icon
            x={-hub * 0.6}
            y={-hub * 0.6}
            width={hub * 1.2}
            height={hub * 1.2}
            className={`transition-colors duration-200 ${lit ? 'text-ink' : on ? 'text-accent' : 'text-accent/50'}`}
          />
        </>
      )}
    </g>
  )
}

// The gears behind the title. `stage` is the working step that is lit, or -1.
export default function Engine({ speed, phase, stage }) {
  const ref = useRef(null)
  const inView = useInView(ref)
  const angle = useRef(0)

  // All gears turn from one angle, set directly on the SVG so React does not re-render.
  useAnimationFrame((_, delta) => {
    if (!inView || speed.get() <= 0) return
    angle.current += (speed.get() * Math.min(delta, 50)) / 1000
    ref.current.querySelectorAll('[data-gear]').forEach((el, i) => {
      el.setAttribute('transform', turn(gears[i], angle.current))
    })
  })

  const running = phase === 'running'
  const at = stageGears[Math.max(stage, 0)]

  return (
    <svg ref={ref} viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} className="h-auto w-full overflow-visible" aria-hidden="true">
      {gears.map((gear) => (
        <Gear key={gear.x} gear={gear} on={running} lit={running && gear.stage === stage} />
      ))}
      {/* The request, moving from one working gear to the next. */}
      <motion.circle
        r="9"
        className="fill-white"
        initial={false}
        animate={{ cx: at.x, cy: at.y - at.r * 0.42, opacity: running ? 1 : 0 }}
        transition={{ duration: 0.34, ease: EASE, opacity: { duration: 0.15 } }}
      />
    </svg>
  )
}
