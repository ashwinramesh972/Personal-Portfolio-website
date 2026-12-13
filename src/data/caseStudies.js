// Client work at EchoApps360. Code is private, so these are told as case studies
// with one headline number each. Every number is from git blame / the resume notes.
export const caseStudies = [
  {
    name: 'Aura',
    kind: 'Women’s health platform · subscription SaaS',
    period: 'Jan – Aug 2026',
    metric: '44%',
    metricLabel: 'of the codebase — top contributor (~52k lines)',
    summary:
      'Owned the user-facing product: billing, health trackers, onboarding, profiles and account security.',
    highlights: [
      'Stripe billing built solo: Checkout, signature-verified webhooks, immediate upgrades, downgrades scheduled via Subscription Schedules, invoices',
      'Menopause, maternal and chronic-illness trackers (~19k lines) with an insights API for mood / symptom trends and medicine adherence',
      'Account security on JWT: email OTP, logout of other sessions on password change, forced re-login, OTP-confirmed deletion',
    ],
    stack: ['Flask', 'SQLAlchemy', 'MySQL', 'Stripe', 'Redis', 'AWS S3', 'React'],
  },
  {
    name: 'Uniwatcher CRM',
    kind: 'Student CRM for study-abroad agencies',
    period: 'Sep 2026 – Present',
    metric: '124/124',
    metricLabel: 'automated end-to-end tests on the WIN Number workflow',
    summary:
      'Built the reports backend from scratch and the approval workflows on a microservice-based CRM.',
    highlights: [
      'Role-based data scoping across 8+ roles (office, counsellor, partner, franchise)',
      'Refactored a 4,000-line reports backend into 13 per-report service / repository classes',
      'WIN Number approvals: request, approve, defer, revoke, locked sequential numbering',
    ],
    stack: ['Flask', 'SQLAlchemy', 'MySQL', 'MS Graph', 'React'],
  },
  {
    name: 'Clarity360',
    kind: 'HR & workforce management portal',
    period: 'Jul 2025 – Oct 2026',
    metric: '77%',
    metricLabel: 'of the Leave module backend (93% of its frontend)',
    summary:
      'Owned leave management end to end and was the top frontend contributor (~25k lines).',
    highlights: [
      'Leave years per organisation, half days, holiday- and working-pattern-aware balances',
      'Revoke rules: only before the leave starts, restoring the balance',
      'Python / pandas importers that migrated a client’s legacy HR data',
    ],
    stack: ['Flask', 'SQLAlchemy', 'MySQL', 'pandas', 'TOTP MFA', 'React'],
  },
]
