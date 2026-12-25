import { motion } from 'framer-motion'
import { FileText } from 'lucide-react'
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
      <nav className="flex items-center gap-1 rounded-full border border-white/10 bg-black/50 p-1.5 shadow-lg shadow-black/40 backdrop-blur-md">
        {navLinks.map((link) => (
          <a
            key={link.id}
            href={`#${link.id}`}
            className={`relative rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${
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
        {/* Phones have no room for this one; they get the link in Experience and the footer */}
        <Link
          to="/journey"
          className="hidden rounded-full px-4 py-1.5 text-sm font-medium text-zinc-300 transition-colors hover:text-white md:block"
        >
          Journey
        </Link>
        <a
          href={profile.resume}
          target="_blank"
          rel="noreferrer"
          className="ml-1 hidden items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-black transition hover:bg-accent/85 sm:inline-flex"
        >
          <FileText className="h-4 w-4" aria-hidden />
          Resume
        </a>
      </nav>
    </motion.header>
  )
}
