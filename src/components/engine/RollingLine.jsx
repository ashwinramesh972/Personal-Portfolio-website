import { AnimatePresence, motion } from 'framer-motion'

const EASE_OUT = [0.22, 1, 0.36, 1]

// One line of the title. When the text changes, the old letters roll up and the new ones
// roll in from below, one after another.
export default function RollingLine({ text, letterClass = '' }) {
  return (
    <span className="relative block h-[1em] overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.span
          key={text}
          className="absolute inset-0 flex justify-center whitespace-pre"
          initial="below"
          animate="shown"
          exit="above"
          transition={{ staggerChildren: 0.03 }}
        >
          {[...text].map((letter, i) => (
            <motion.span
              key={i}
              className={`inline-block ${letterClass}`}
              variants={{ below: { y: '105%' }, shown: { y: 0 }, above: { y: '-105%' } }}
              transition={{ duration: 0.55, ease: EASE_OUT }}
            >
              {letter}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
