// Case-study pages at /projects/<slug>.
// In `flow.steps`, `requests` says how each request moves through the architecture nodes (by id),
// `waiting` marks one that is held up and `locked` puts a lock on a node.

export const projectDetails = {
  evenza: {
    name: 'Evenza',
    status: 'In progress',
    tagline: 'Event platform built as separate Flask services',
    image: '/evenza-preview.webp',
    imageAlt: 'Evenza screens: browse events, event detail with ticket booking, admin approval queue',
    summary:
      'Evenza helps people in Kerala find, host and join local events: meetups, classes, concerts, treks. Hosts create events and an admin approves them, helped by automatic checks. Attendees join free or paid events, go on a waitlist when an event is full, get a QR ticket, check in at the door and review the event afterwards. It’s a rebuild of my earlier Django project as separate services.',
    stats: [
      { value: '240+', label: 'automated tests (pytest, Vitest)' },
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
        [{ id: 'browser', label: 'Browser', note: 'React + Vite + MUI, TanStack Query' }],
        [{ id: 'gateway', label: 'nginx gateway', note: '/api/auth · /api/* · /api/payments' }],
        [
          { id: 'auth', label: 'auth-service', note: 'register, login, RS256 JWT + JWKS, bans' },
          { id: 'core', label: 'Evenza core', note: 'events, approvals, tickets, check-in, reviews' },
          { id: 'payments', label: 'payment-service', note: 'Stripe checkout, being built', muted: true },
        ],
        [
          { id: 'auth-db', label: 'Postgres', note: 'auth database' },
          { id: 'core-db', label: 'Postgres', note: 'core database' },
          { id: 'worker', label: 'Redis → Celery', note: 'worker: emails · beat: holds, reminders' },
        ],
      ],
      caption:
        'Core verifies tokens with the auth service’s public key, fetched from JWKS and cached, so there’s no call to auth on every request. Everything runs with Docker Compose.',
    },
    flow: {
      title: 'Two people, one last seat',
      run: 'Send both requests',
      again: 'Run it again',
      steps: [
        {
          text: 'Two people press Join on the last seat at the same moment. The gateway passes both requests to the core service.',
          requests: [
            { name: 'A', path: ['browser', 'gateway', 'core'] },
            { name: 'B', path: ['browser', 'gateway', 'core'] },
          ],
        },
        {
          text: 'Core checks both access tokens itself, with the public key it cached from the auth service. No extra call is needed.',
          requests: [
            { name: 'A', path: ['core'], note: 'token OK' },
            { name: 'B', path: ['core'], note: 'token OK' },
          ],
        },
        {
          text: 'Request A locks the event row in Postgres (SELECT … FOR UPDATE). Request B has to wait for that lock.',
          locked: 'core-db',
          requests: [
            { name: 'A', path: ['core', 'core-db'] },
            { name: 'B', path: ['core'], note: 'waiting', waiting: true },
          ],
        },
        {
          text: 'One seat is free, so A gets a ticket that is held for 10 minutes. Saving it releases the lock.',
          requests: [
            { name: 'A', path: ['core-db', 'core', 'gateway', 'browser'], note: 'seat held' },
            { name: 'B', path: ['core'], note: 'waiting', waiting: true },
          ],
        },
        {
          text: 'Now B counts the seats, finds none left and joins the waitlist. The seat was never sold twice.',
          requests: [
            { name: 'A', path: ['browser'], note: 'seat held' },
            { name: 'B', path: ['core', 'core-db', 'core', 'gateway', 'browser'], note: 'waitlist' },
          ],
        },
        {
          text: 'When A’s ticket is confirmed and saved, the email goes to a background worker. If A never pays, the hold is released.',
          requests: [
            { name: 'A', path: ['browser', 'gateway', 'core', 'worker'], note: 'email queued' },
            { name: 'B', path: ['browser'], note: 'waitlist' },
          ],
        },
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
    tagline: 'Fitness tracker, live and installable',
    image: '/fitos-preview.webp',
    imageAlt: 'FitOS screens: stats report card, dashboard with calorie balance, nutrition tracker',
    summary:
      'FitOS is a mobile-first fitness tracker built around my own 16-week cut plan. It shows today’s workout from the active plan and tracks food, water, cardio, sleep and a daily journal. The dashboard shows the day’s calorie equation (maintenance − food + cardio), and a stats hub covers workouts, nutrition, body, recovery and the journal.',
    stats: [
      { value: '9', label: 'Flask API modules' },
      { value: '32', label: 'automated API tests' },
      { value: '15 min', label: 'access tokens, silent refresh' },
      { value: 'PWA', label: 'installable on a phone' },
    ],
    architecture: {
      layers: [
        [{ id: 'app', label: 'React PWA', note: 'Vite + Tailwind · hosted on Vercel' }],
        [{ id: 'api', label: 'Flask API', note: 'Gunicorn on Render · 9 blueprints' }],
        [
          { id: 'db', label: 'PostgreSQL', note: 'Neon (serverless Postgres)' },
          { id: 'logs', label: 'Rotating logs', note: 'per-day request logs' },
        ],
      ],
      caption:
        'Each module (auth, workout, food, water, cardio, sleep, notes, plan, progress) is a blueprint with routes and a controller, sharing helpers for the BMR/TDEE, calorie and sleep maths.',
    },
    flow: {
      title: 'How sign-in stays smooth',
      run: 'Let the token expire',
      again: 'Run it again',
      steps: [
        {
          text: 'Signing in returns an access token that lasts 15 minutes and a refresh token that lasts 30 days.',
          requests: [{ name: 'A', path: ['app', 'api', 'db', 'api', 'app'], note: 'signed in' }],
        },
        {
          text: 'The access token runs out. The next two requests both come back with “token_expired”.',
          requests: [
            { name: 'A', path: ['app', 'api', 'app'], note: 'expired', waiting: true },
            { name: 'B', path: ['app', 'api', 'app'], note: 'expired', waiting: true },
          ],
        },
        {
          text: 'The app holds B back and refreshes the token once, instead of once per request.',
          requests: [
            { name: 'A', path: ['app', 'api', 'app'], note: 'new token' },
            { name: 'B', path: ['app'], note: 'waiting', waiting: true },
          ],
        },
        {
          text: 'Then it sends both requests again with the new token. The person using the app never notices.',
          requests: [
            { name: 'A', path: ['app', 'api', 'db', 'api', 'app'], note: 'done' },
            { name: 'B', path: ['app', 'api', 'db', 'api', 'app'], note: 'done' },
          ],
        },
        {
          text: 'A missing or invalid token is different: that signs the person out cleanly.',
          requests: [{ name: 'A', path: ['app', 'api', 'app'], note: 'signed out', waiting: true }],
        },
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
        title: 'How I fixed them',
        text: 'The browser now sends its time zone, so “today” is the user’s own day. The API checks sleep times and rejects impossible amounts, water entries can be undone, and 32 tests cover all of it so these bugs can’t come back unnoticed.',
      },
    ],
    stack: ['Flask', 'SQLAlchemy', 'Flask-JWT-Extended', 'PostgreSQL', 'Gunicorn', 'React', 'Vite', 'Tailwind', 'Axios', 'PWA'],
    links: [{ label: 'fitnessapp', href: 'https://github.com/ashwinramesh972/fitnessapp' }],
    live: 'https://fitnessapp-five-eta.vercel.app/',
  },
}
