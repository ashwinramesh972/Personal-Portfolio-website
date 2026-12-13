// Personal projects. Set `github` / `live` to null to hide a link.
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
    name: 'Reminder & Notification Service',
    tagline: 'Built from scratch to learn the pattern',
    description:
      'A recurring reminder queue and a cron worker that sends FCM push, email and in-app notifications, with failed-send tracking. Rebuilt on my own to fully understand the system I extended at work.',
    image: null,
    stack: ['Python', 'Flask', 'APScheduler', 'FCM', 'MySQL'],
    // TODO: add the GitHub link once the repo is public
    github: null,
    live: null,
  },
]
