import { motion } from 'framer-motion'
import { FileText, Footprints } from 'lucide-react'
import { navLinks, profile } from '../data/profile'
import { useActiveSection } from '../hooks/useActiveSection'
import { Link } from '../hooks/useRoute'

const ids = navLinks.map((l) => l.id)

export default function Navbar() {
  const active = useActiveSection(ids)

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="fixed inset-x-0 top-4 z-50 flex justify-center px-3"
    >
      <nav className="flex items-center gap-0.5 rounded-full border border-white/10 bg-black/50 p-1.5 shadow-lg shadow-black/40 backdrop-blur-md sm:gap-1">
        {navLinks.map((link) => (
          <a
            key={link.id}
            href={`#${link.id}`}
            className={`relative rounded-full px-2 py-1.5 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${
              active === link.id ? 'text-black' : 'text-zinc-300 hover:text-white'
            } ${link.id === 'home' ? 'hidden sm:block' : ''}`}
          >
            {active === link.id && (
              <motion.span
                layoutId="nav-pill"
                className="absolute inset-0 rounded-full bg-white"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative">{link.label}</span>
          </a>
        ))}
        {/* Small screens show these two as icons; the words stay for screen readers. The narrowest phones
            only fit one, and Resume already has a big button in the hero. */}
        <Link
          to="/journey"
          className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium text-accent transition-colors hover:text-white sm:h-8 sm:w-8 md:h-auto md:w-auto md:px-4 md:py-1.5 md:text-zinc-300"
        >
          <Footprints className="h-4 w-4 md:hidden" aria-hidden />
          <span className="sr-only md:not-sr-only">Journey</span>
        </Link>
        <a
          href={profile.resume}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-7 w-7 items-center justify-center gap-1.5 rounded-full bg-accent text-sm font-semibold text-black transition hover:bg-accent/85 max-[359px]:hidden sm:ml-1 sm:h-auto sm:w-auto sm:px-3 sm:py-1.5"
        >
          <FileText className="h-4 w-4" aria-hidden />
          <span className="sr-only sm:not-sr-only">Resume</span>
        </a>
      </nav>
    </motion.header>
  )
}
