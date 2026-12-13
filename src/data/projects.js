import { BellRing, Dumbbell, Mic, Ticket } from 'lucide-react'

// Personal projects. Set `github` / `live` to null to hide a link.
// `icon` is shown when there is no `image`. `status` (optional) shows a small badge, e.g. 'In progress'.
export const projects = [
  {
    name: 'Evenza',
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
    // TODO: repo is private right now (GitHub returns 404). Make it public, then restore:
    // github: 'https://github.com/ashwinramesh972/devshorts',
    github: null,
    live: null,
  },
  {
    name: 'Voice Assistant',
    tagline: 'Offline voice launcher for my dev setup',
    description:
      'Say "open aura" and it starts the right project. Speech-to-text with Vosk, fuzzy matching with confidence thresholds (suggests instead of guessing on near-ties), actions for scripts, apps and URLs, spoken replies. Fully offline and free.',
    image: null,
    icon: Mic,
    stack: ['Python', 'Vosk', 'rapidfuzz', 'pyttsx3', 'tkinter'],
    // TODO: set to 'https://github.com/ashwinramesh972/voice-assistant' once the repo is public
    github: null,
    live: null,
  },
  {
    name: 'Reminder & Notification Service',
    tagline: 'Built from scratch to learn the pattern',
    description:
      'A recurring reminder queue and a cron worker that sends FCM push, email and in-app notifications, with failed-send tracking. Rebuilt on my own to fully understand the system I extended at work.',
    image: null,
    icon: BellRing,
    stack: ['Python', 'Flask', 'APScheduler', 'FCM', 'MySQL'],
    // TODO: add the GitHub link once the repo is public
    github: null,
    live: null,
  },
]
