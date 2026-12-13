import { BellRing, Mic } from 'lucide-react'

// Personal projects. Set `github` / `live` to null to hide a link.
// `icon` is shown when there is no `image`.
export const projects = [
  {
    name: 'DevShorts',
    tagline: 'Automated coding-video pipeline',
    description:
      'Turns a JSON script into a narrated vertical coding video: TTS voice, syntax-highlighted code cards timed to the narration, captions, assembled with MoviePy / FFmpeg. A job queue and a Flask + React dashboard handle queueing, rendering and review.',
    image: '/devshorts-dashboard.webp',
    imageAlt: 'DevShorts dashboard showing the render queue and a video preview',
    stack: ['Python', 'Flask', 'MoviePy', 'FFmpeg', 'edge-tts', 'React'],
    github: 'https://github.com/ashwinramesh972/devshorts',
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
