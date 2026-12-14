import { Dumbbell, Mic, Ticket } from 'lucide-react'

// Personal projects. Set `github` / `live` to null to hide a link.
// Keep this to the best 4 (clean 2x2 grid). The notification-service card was removed
// on 13 Dec 2026 until its code is on GitHub (copy in git history, commit before this one).
// `icon` is shown when there is no `image`. `status` (optional) shows a small badge, e.g. 'In progress'.
export const projects = [
  {
    name: 'Evenza',
    caseStudy: 'evenza',
    tagline: 'Event platform built as three Flask services',
    status: 'In progress',
    description:
      'Find, host and join local events in Kerala. Core, auth (RS256 JWTs published as JWKS, refresh rotation, bans) and payment services behind an nginx gateway. Seat-safe ticketing with Postgres row locks and an auto-promoting waitlist, QR check-in, admin approval queue, Celery emails and reminders, reviews and a community feed. 240+ tests across pytest, Vitest and Playwright. Stripe payments are next.',
    image: '/evenza-preview.webp',
    imageAlt: 'Evenza screens: browse Kerala events, event detail with ticket booking, and the admin approval queue with automatic checks',
    icon: Ticket,
    stack: ['Flask', 'PostgreSQL', 'Redis', 'Celery', 'nginx', 'Docker', 'React'],
    github: 'https://github.com/ashwinramesh972/Evenza',
    live: null,
  },
  {
    name: 'FitOS',
    caseStudy: 'fitos',
    tagline: 'Fitness tracking PWA, live',
    description:
      "Mobile-first tracker built around my own 16-week plan: today's workout, food with nutrition, water, cardio, sleep and a journal, with a daily calorie equation (TDEE − food + cardio) and a stats hub. Flask API with 9 modules and JWT access/refresh tokens, React PWA with silent token refresh, PostgreSQL.",
    image: '/fitos-preview.webp',
    imageAlt: 'FitOS screens: stats report card, dashboard with calorie balance, and the nutrition tracker',
    icon: Dumbbell,
    stack: ['Flask', 'PostgreSQL', 'JWT', 'React', 'Tailwind', 'PWA'],
    github: 'https://github.com/ashwinramesh972/fitnessapp',
    live: 'https://fitnessapp-five-eta.vercel.app/',
  },
  {
    name: 'DevShorts',
    tagline: 'Automated, animated coding-video pipeline',
    description:
      'Turns a JSON script into an animated, narrated vertical coding video. TTS with a pause planner (optional local voice clone), a Remotion renderer with self-typing code, camera moves, diff and terminal animations and quiz formats, sound effects generated in code and synced from one shared timeline, plus a job queue and a Flask + React dashboard.',
    image: '/devshorts-dashboard.webp',
    imageAlt: 'DevShorts dashboard showing the render queue and a video preview',
    stack: ['Python', 'Remotion', 'React', 'Flask', 'FFmpeg', 'edge-tts', 'NumPy'],
    github: 'https://github.com/ashwinramesh972/devshorts',
    live: null,
  },
  {
    name: 'Voice Assistant',
    tagline: 'Offline voice launcher for my dev setup',
    description:
      'Say "open" and a project name and it runs that project\'s launcher, opens an app or a website, and confirms out loud. Speech-to-text with Vosk limited to the command words, fuzzy matching with rapidfuzz (scorer picked by testing four on real inputs) that suggests instead of guessing on low scores or near-ties. Fully offline and free.',
    image: '/voice-assistant-preview.webp',
    imageAlt: 'Terminal session of the voice assistant: a spoken command opens a project, and an unclear one gets "Did you mean" suggestions',
    icon: Mic,
    stack: ['Python', 'Vosk', 'rapidfuzz', 'pyttsx3', 'sounddevice'],
    github: 'https://github.com/ashwinramesh972/voice-assistant',
    live: null,
  },
]
