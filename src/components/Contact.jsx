import { useState } from 'react'
import { Mail, Copy, Check, ArrowUpRight } from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import { FaLinkedin } from 'react-icons/fa'
import { profile, navLinks } from '../data/profile'
import { Section, Card, Reveal } from './ui'

function useCopy() {
  const [copied, setCopied] = useState(false)
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${text}`
    }
  }
  return [copied, copy]
}

export function Contact() {
  const [copied, copy] = useCopy()

  return (
    <Section id="contact">
      <Reveal>
        <Card className="relative overflow-hidden p-8 text-center sm:p-14">
          <div className="hero-glow pointer-events-none absolute inset-0 opacity-70" />
          <div className="relative">
            <p className="font-mono text-xs tracking-wider text-accent/80">// Contact</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">Let’s build something.</h2>
            <p className="mx-auto mt-4 max-w-lg text-zinc-400">
              Open to backend and full-stack roles. The fastest way to reach me is email.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
              >
                <Mail className="h-4 w-4" /> {profile.email}
              </a>
              <button
                onClick={() => copy(profile.email)}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-white/50"
              >
                {copied ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied' : 'Copy email'}
              </button>
            </div>
          </div>
        </Card>
      </Reveal>
    </Section>
  )
}

export function Footer() {
  const social = [
    { label: 'Email', href: `mailto:${profile.email}`, icon: Mail },
    { label: 'LinkedIn', href: profile.linkedin, icon: FaLinkedin },
    { label: 'GitHub', href: profile.github, icon: SiGithub },
  ]

  return (
    <footer className="mx-auto w-full max-w-5xl px-5 pb-10">
      <div className="grid gap-10 rounded-2xl border border-white/10 bg-white/[0.02] p-8 sm:grid-cols-[1fr_auto_auto] sm:gap-16">
        <p className="whitespace-nowrap text-5xl font-black leading-none tracking-tighter text-white sm:text-6xl">
          Ashwin P<span className="text-accent">.</span>
        </p>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Explore</h3>
          <ul className="space-y-2 text-sm">
            {navLinks.map((l) => (
              <li key={l.id}>
                <a href={`/#${l.id}`} className="text-zinc-400 hover:text-white">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Connect</h3>
          <ul className="space-y-2 text-sm">
            {social.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-zinc-400 hover:text-white"
                >
                  <Icon className="h-3.5 w-3.5" /> {label}
                  {href.startsWith('http') && <ArrowUpRight className="h-3 w-3" />}
                </a>
              </li>
            ))}
            <li>
              <a href={profile.resume} target="_blank" rel="noreferrer" className="text-zinc-400 hover:text-white">
                Resume (PDF)
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="mt-6 flex justify-between font-mono text-xs text-zinc-600">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>Built with React + Vite</span>
      </div>
    </footer>
  )
}
