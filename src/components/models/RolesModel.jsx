import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { UserRound } from 'lucide-react'
import { rolesModel as text } from '../../data/models'
import ModelPanel from './ModelPanel'

const students = Array.from({ length: text.total }, (_, i) => i)

// The same list of students, filtered by the role that is asking.
export default function RolesModel({ active }) {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [touched, setTouched] = useState(false)
  const role = text.roles[index]
  const count = students.filter(role.sees).length

  // Shows the other roles once by itself, unless the visitor is already using it.
  useEffect(() => {
    if (!active || touched || reduced || index >= 3) return
    const timer = setTimeout(() => setIndex(index + 1), 1100)
    return () => clearTimeout(timer)
  }, [active, touched, reduced, index])

  return (
    <ModelPanel title={text.title} message={text.text(role.name, count, text.total)}>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {text.roles.map((r, i) => (
          <button
            key={r.name}
            type="button"
            aria-pressed={i === index}
            onClick={() => {
              setTouched(true)
              setIndex(i)
            }}
            className={`min-h-11 rounded-lg border text-sm font-medium transition active:scale-[0.97] ${
              i === index ? 'border-accent bg-accent text-black' : 'border-white/15 text-zinc-200 hover:border-accent/60'
            }`}
          >
            {r.name}
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-8 gap-1.5" aria-hidden="true">
        {students.map((i) => (
          <span
            key={i}
            style={{ transitionDelay: `${(i % 8) * 25 + Math.floor(i / 8) * 40}ms` }}
            className={`grid aspect-square place-items-center rounded-md transition duration-300 ${
              role.sees(i) ? 'bg-accent text-black' : 'scale-75 bg-white/5 text-white/20'
            }`}
          >
            <UserRound className="h-4 w-4" />
          </span>
        ))}
      </div>
    </ModelPanel>
  )
}
