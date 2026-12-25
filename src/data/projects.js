import { Dumbbell, Mic, Ticket } from 'lucide-react'

// Personal projects, shown as a 2x2 grid. Set `github` / `live` to null to hide a link.
// `icon` is shown when there is no `image`. `status` (optional) shows a small badge.
export const projects = [
  {
    name: 'Evenza',
    caseStudy: 'evenza',
    tagline: 'Event platform built as separate Flask services',
    status: 'In progress',
    description:
      'Find, host and join local events in Kerala. Row locks stop the last seat from being sold twice, a waitlist fills seats that free up, and tickets are QR codes checked at the door. Covered by 240+ automated tests.',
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
    tagline: 'Fitness tracker, live and installable',
    description:
      'Shows today’s workout and tracks food, water, cardio, sleep and a journal, with a calorie balance that updates through the day. Sign-in refreshes itself, so nobody is logged out in the middle of a workout.',
    image: '/fitos-preview.webp',
    imageAlt: 'FitOS screens: stats report card, dashboard with calorie balance, and the nutrition tracker',
    icon: Dumbbell,
    stack: ['Flask', 'PostgreSQL', 'JWT', 'React', 'Tailwind', 'PWA'],
    github: 'https://github.com/ashwinramesh972/fitnessapp',
    live: 'https://fitnessapp-five-eta.vercel.app/',
  },
  {
    name: 'DevShorts',
    tagline: 'Turns a script into a finished coding video',
    description:
      'It speaks the script, types out the code, and adds captions and sound effects, all timed from one shared timeline so they stay in sync. A dashboard renders a whole queue of videos unattended.',
    image: '/devshorts-dashboard.webp',
    imageAlt: 'DevShorts dashboard showing the render queue and a video preview',
    stack: ['Python', 'Remotion', 'React', 'Flask', 'FFmpeg', 'edge-tts', 'NumPy'],
    github: 'https://github.com/ashwinramesh972/devshorts',
    live: null,
  },
  {
    name: 'Voice Assistant',
    tagline: 'Starts my projects by voice, fully offline',
    description:
      'Say “open” and a project name, and it starts that project and answers out loud. When it isn’t sure what it heard, it asks instead of guessing. I tested four matching methods on real inputs before picking one.',
    image: '/voice-assistant-preview.webp',
    imageAlt: 'Terminal session of the voice assistant: a spoken command opens a project, and an unclear one gets "Did you mean" suggestions',
    icon: Mic,
    stack: ['Python', 'Vosk', 'rapidfuzz', 'pyttsx3', 'sounddevice'],
    github: 'https://github.com/ashwinramesh972/voice-assistant',
    live: null,
  },
]
