// Case-study pages at /projects/<slug>. Only what's built: Evenza's text is from
// its case-study brief (13 Dec 2026); FitOS's from the live test and code review.

export const projectDetails = {
  evenza: {
    name: 'Evenza',
    status: 'In progress',
    tagline: 'Event platform built as three Flask services',
    image: '/evenza-preview.webp',
    imageAlt: 'Evenza screens: browse events, event detail with ticket booking, admin approval queue',
    summary:
      'Evenza helps people in Kerala find, host and join local events: meetups, classes, concerts, treks. Hosts create events and an admin approves them, helped by automatic checks. Attendees join free or paid events, go on a waitlist when an event is full, get a QR ticket, check in at the door and review the event afterwards. It’s a rebuild of my earlier Django project as separate services.',
    stats: [
      { value: '250', label: 'automated tests (pytest, Vitest)' },
      { value: '3', label: 'Flask services behind one gateway' },
      { value: '20', label: 'merged pull requests' },
      { value: '40-step', label: 'Playwright end-to-end run' },
    ],
    why: {
      title: 'Why separate services?',
      points: [
        'Reuse: every project needs login and most need payments. The auth and payment services hold no Evenza logic, so the next project can use them as they are.',
        'Isolation: each service has its own database and only the auth service holds the signing key, so a bug in event code can’t reach password hashes.',
        'Learning: real experience with token verification between services, a gateway, background workers and a multi-service Docker setup.',
      ],
      tradeoff:
        'The cost is more moving parts (a gateway, three databases, a worker and a scheduler), startup-order problems and no transactions across services. At this scale a well-structured monolith would have been enough. This was a choice for reuse and learning, not performance.',
    },
    architecture: {
      layers: [
        [{ label: 'Browser', note: 'React + Vite + MUI, TanStack Query' }],
        [{ label: 'nginx gateway', note: '/api/auth · /api/* · /api/payments' }],
        [
          { label: 'auth-service', note: 'register, login, RS256 JWT + JWKS, bans' },
          { label: 'Evenza core', note: 'events, approvals, tickets, check-in, reviews' },
          { label: 'payment-service', note: 'scaffold — Stripe next', muted: true },
        ],
        [
          { label: 'Postgres', note: 'auth database' },
          { label: 'Postgres', note: 'core database' },
          { label: 'Redis → Celery', note: 'worker: emails · beat: holds, reminders' },
        ],
      ],
      caption:
        'Core verifies tokens with the auth service’s public key, fetched from JWKS and cached, so there’s no call to auth on every request. Everything runs with Docker Compose.',
    },
    flow: {
      title: 'Request flow: joining a paid event',
      steps: [
        'The browser sends POST /api/events/:id/join with its access token; the gateway passes it to core.',
        'Core verifies the JWT with the cached public key from the auth service’s JWKS endpoint.',
        'Core locks the event row (SELECT … FOR UPDATE) and counts seats. If there’s room it creates a pending ticket that holds the seat for 10 minutes; if not, the person joins the waitlist.',
        'On payment the ticket is confirmed and an in-app notification is written in the same transaction.',
        'After the commit, the confirmation email is queued to Celery. If nobody pays, Celery beat releases the hold.',
      ],
    },
    decisions: [
      {
        decision: 'RS256 tokens with a JWKS endpoint',
        rejected: 'HS256 with one secret shared by every service',
        why: 'Only the auth service can sign tokens. Other services verify with a public key and hold no secret, and keys can be rotated without redeploying them.',
      },
      {
        decision: 'Row locks when joining an event and when checking in',
        rejected: 'Counting seats without a lock, or a counter column',
        why: 'Two people joining at the same moment can’t both take the last seat, and a ticket can’t be checked in twice.',
      },
      {
        decision: 'Email queued to Celery only after the commit',
        rejected: 'Sending email inside the request',
        why: 'A failed request never sends an email about something that didn’t happen, and a slow mail server can’t block or fail the request.',
      },
      {
        decision: 'Auth and payment services kept project-agnostic',
        rejected: 'One monolith, or Evenza rules inside auth',
        why: 'They configure from env vars only and never read another service’s database, so they can be reused as they are.',
      },
    ],
    problems: [
      {
        title: 'Gateway crashed on startup',
        text: 'nginx failed with “host not found in upstream” whenever it started before the other containers. It now resolves service names on each request through Docker’s DNS, so a service that isn’t up yet returns 502 instead of taking the gateway down.',
      },
      {
        title: 'Bugs found by an end-to-end test',
        text: 'A 40-step Playwright run with a host, an admin and three guests, on mobile and in dark mode, found a cancellation fee rounded two different ways, a comment thread that collapsed after a like, and cancelled tickets listed as upcoming. All fixed with tests.',
      },
    ],
    next: ['Stripe checkout and refunds in the payment service', 'Realtime chat', 'Admin analytics', 'Hardening and deployment'],
    stack: ['Flask', 'SQLAlchemy', 'PostgreSQL', 'Redis', 'Celery', 'nginx', 'Docker Compose', 'React', 'MUI', 'pytest', 'Vitest', 'Playwright'],
    links: [
      { label: 'Evenza (core)', href: 'https://github.com/ashwinramesh972/Evenza' },
      { label: 'auth-service', href: 'https://github.com/ashwinramesh972/auth-service' },
      { label: 'payment-service', href: 'https://github.com/ashwinramesh972/payment-service' },
    ],
    live: null,
  },

  fitos: {
    name: 'FitOS',
    tagline: 'Fitness tracking PWA, live',
    image: '/fitos-preview.webp',
    imageAlt: 'FitOS screens: stats report card, dashboard with calorie balance, nutrition tracker',
    summary:
      'FitOS is a mobile-first fitness tracker built around my own 16-week cut plan. It shows today’s workout from the active plan and tracks food, water, cardio, sleep and a daily journal. The dashboard shows the day’s calorie equation (maintenance − food + cardio), and a stats hub covers workouts, nutrition, body, recovery and the journal.',
    stats: [
      { value: '9', label: 'Flask API modules' },
      { value: '3', label: 'free hosts: Vercel, Render, Neon' },
      { value: '15 min', label: 'access tokens, silent refresh' },
      { value: 'PWA', label: 'installable on a phone' },
    ],
    architecture: {
      layers: [
        [{ label: 'React PWA', note: 'Vite + Tailwind · hosted on Vercel' }],
        [{ label: 'Flask API', note: 'Gunicorn on Render · 9 blueprints' }],
        [
          { label: 'PostgreSQL', note: 'Neon (serverless Postgres)' },
          { label: 'Rotating logs', note: 'per-day request logs' },
        ],
      ],
      caption:
        'Each module (auth, workout, food, water, cardio, sleep, notes, plan, progress) is a blueprint with routes and a controller, sharing helpers for the BMR/TDEE, calorie and sleep maths.',
    },
    flow: {
      title: 'How login stays smooth',
      steps: [
        'Login returns a 15-minute access token and a 30-day refresh token.',
        'Every request carries the access token; when it expires the API answers with error_type "token_expired".',
        'The Axios client queues any other requests, refreshes the token once, then replays the queue, so the user never sees the expiry.',
        'Any other 401 (missing or invalid token) logs the user out cleanly.',
      ],
    },
    decisions: [
      {
        decision: 'Calorie engine from Mifflin-St Jeor BMR × activity level',
        rejected: 'A fixed calorie target',
        why: 'Logging a new weight recalculates maintenance calories, so the daily target follows the body as it changes.',
      },
      {
        decision: 'Short access tokens plus a refresh token',
        rejected: 'One long-lived token',
        why: 'A leaked access token is only useful for 15 minutes, and the silent refresh keeps the app from logging people out mid-workout.',
      },
      {
        decision: 'One JSON error shape (error, field, code)',
        rejected: 'Free-form error messages',
        why: 'The frontend can highlight the exact field that failed instead of showing a generic error.',
      },
    ],
    problems: [
      {
        title: 'Found by testing the live app',
        text: 'A full run-through on the deployed app turned up a Save button hidden behind the bottom navigation, “today” following the server’s UTC clock (days rolled over at 05:30 IST), a nap that ended before it started saved as 23 hours, no upper limits on amounts and a crash on non-numeric input.',
      },
      {
        title: 'The fix, in review (PR #5)',
        text: 'The browser now sends its time zone and the API works out the user’s local date. The PR also adds validation and limits, a water undo, a production check for the token secret, a fix for the demo seeder and the project’s first 33 automated tests.',
      },
    ],
    next: ['Merge and deploy the fixes in PR #5', 'Revocable refresh tokens', 'Plans and goals for any user, not just mine'],
    stack: ['Flask', 'SQLAlchemy', 'Flask-JWT-Extended', 'PostgreSQL', 'Gunicorn', 'React', 'Vite', 'Tailwind', 'Axios', 'PWA'],
    links: [{ label: 'fitnessapp', href: 'https://github.com/ashwinramesh972/fitnessapp' }],
    live: 'https://fitnessapp-five-eta.vercel.app/',
  },
}
