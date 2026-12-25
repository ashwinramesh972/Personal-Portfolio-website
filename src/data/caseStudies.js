// Client work at EchoApps360. The code is private, so each project is told as a short case
// study with one headline number.
// `answer` is what the hero's engine brings back: two short lines (max 9 letters) and a sentence.
export const caseStudies = [
  {
    id: 'aura',
    name: 'Aura',
    answer: {
      lines: ['44% OF', 'THE CODE'],
      text: 'Top contributor to Aura, a women’s health platform: about 52k lines, with Stripe billing built solo.',
    },
    kind: 'Women’s health platform · subscription SaaS',
    period: 'Jan – Aug 2026',
    scale: ['Live in production', 'Team of four'],
    metric: '44%',
    metricLabel: 'of the codebase, the most of anyone on the team (~52k lines)',
    summary:
      'I owned the product its users see: billing, health trackers, onboarding, profiles and account security.',
    highlights: [
      'Stripe billing, built solo: checkout, signature-verified webhooks, immediate upgrades, scheduled downgrades and invoices',
      'Menopause, maternal and chronic-illness trackers (~19k lines), with an insights API for mood and symptom trends and medicine adherence',
      'Account security: email codes, logout of other devices on a password change, and a code to confirm account deletion',
    ],
    stack: ['Flask', 'SQLAlchemy', 'MySQL', 'Stripe', 'Redis', 'AWS S3', 'React'],
  },
  {
    id: 'uniwatcher',
    name: 'Uniwatcher CRM',
    answer: {
      lines: ['124/124', 'TESTS'],
      text: 'Every end-to-end test passes on the approval workflow I built for Uniwatcher, a student CRM with 8+ roles.',
    },
    kind: 'Student CRM for study-abroad agencies',
    period: 'Sep 2026 – Present',
    scale: ['Used by 82 staff', '~20,000 student records', 'Team of five'],
    metric: '124/124',
    metricLabel: 'automated end-to-end tests pass on the enrolment-number workflow',
    summary: 'I built the reports backend from scratch, and the approval workflow that gives each student an enrolment number.',
    highlights: [
      'Every report shows only what a role may see, across 8+ roles (office, counsellor, partner, franchise)',
      'Split a 4,000-line reports backend into 13 report classes that share one access layer',
      'Enrolment numbers can be requested, approved, deferred and revoked, with row locks so no two students get the same one',
    ],
    stack: ['Flask', 'SQLAlchemy', 'MySQL', 'MS Graph', 'React'],
  },
  {
    id: 'clarity360',
    name: 'Clarity360',
    answer: {
      lines: ['77% OF', 'BACKEND'],
      text: 'I owned leave management in Clarity360, an HR portal: 77% of its backend and 93% of its frontend.',
    },
    kind: 'HR & workforce management portal',
    period: 'Jul 2025 – Oct 2026',
    scale: ['Used by three organisations', '~180 employees', 'Team of three'],
    metric: '77%',
    metricLabel: 'of the leave module’s backend, and 93% of its frontend',
    summary: 'I owned leave management end to end and wrote more of the frontend than anyone else (~25k lines).',
    highlights: [
      'Balances that know each organisation’s leave year, its public holidays and each person’s working days',
      'Half days, and approved leave that can only be revoked before it starts, with the days given back',
      'Python and pandas importers that moved a client’s old HR data: contracts, managers, locations and leave balances',
    ],
    stack: ['Flask', 'SQLAlchemy', 'MySQL', 'pandas', 'TOTP MFA', 'React'],
  },
]

// Client work without a headline number, shown as one smaller card.
export const moreClientWork = {
  id: 'young-london',
  name: 'Young London',
  kind: 'HR & recruitment app',
  period: 'Jul – Sep 2025 · Dec 2026',
  highlights: [
    'Help center built end to end: four levels of guides from one API, with search and links straight to a guide',
    'Signed HR forms saved as PDFs automatically: 37 forms, filed per person, with role checks and delete protection',
    'Dashboard and support tickets rebuilt in a new React frontend',
  ],
  stack: ['Flask', 'SQLAlchemy', 'MySQL', 'React'],
}
