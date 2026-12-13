import { Medal, FileBadge } from 'lucide-react'

// Work and education timeline. Wording matches the verified resume (Dec 2026).
export const work = [
  {
    org: 'EchoApps360',
    initials: 'EA',
    logo: '/logo-echoapps360.webp',
    role: 'Software Developer · Remote',
    period: 'Jul 2025 – Present',
    points: [
      'Top contributor to a subscription women’s-health platform (44% of the codebase, ~52k lines); built Stripe billing and the core health trackers end to end.',
      'Built the reports backend for a multi-role study-abroad CRM and refactored a 4,000-line module into 13 per-report classes sharing one access-scoping layer.',
      'Owned the leave-management module of an HR portal across backend and frontend.',
      'Moved blocked OTP email to Microsoft Graph (OAuth 2.0), working with the client’s IT team on the Azure app registration.',
    ],
    stack: ['Python', 'Flask', 'SQLAlchemy', 'MySQL', 'Redis', 'React'],
  },
  {
    org: 'Quest Innovative Solutions',
    initials: 'QI',
    logo: '/logo-quest.webp',
    role: 'Python Full Stack Developer Trainee · Kannur',
    period: 'Oct 2024 – Jul 2025',
    points: [
      'Built REST APIs with Django REST Framework and MySQL for EvenzA and a Student Management System.',
      'Worked in a five-member team with Git, code reviews, sprints, stand-ups and pair programming.',
    ],
    stack: ['Python', 'Django', 'DRF', 'MySQL'],
  },
]

export const education = [
  {
    org: 'Career break — CDS preparation',
    initials: 'CB',
    icon: Medal,
    role: 'Full-time preparation for the Combined Defence Services exam',
    period: '2021 – 2024',
    points: [
      'Prepared full time to become an army officer, then moved into software in 2024.',
      'NCC B & C Certificates.',
    ],
  },
  {
    org: 'Kannur University',
    initials: 'KU',
    logo: '/logo-kannur-university.webp',
    role: 'B.Sc. Physics · 72.28%',
    period: '2018 – 2021',
    points: [],
  },
  {
    org: 'Certifications',
    initials: 'CE',
    icon: FileBadge,
    role: 'Udemy (Dr. Angela Yu)',
    period: '2024',
    points: ['100 Days of Code – Python Bootcamp', 'Complete Web Development Bootcamp'],
  },
]
