import { Medal, FileBadge } from 'lucide-react'

// Work and education timeline. Facts and dates match the resume.
export const work = [
  {
    org: 'EchoApps360',
    initials: 'EA',
    logo: '/logo-echoapps360.webp',
    role: 'Software Developer · Remote',
    period: 'Jul 2025 – Present',
    points: [
      'Built Stripe billing and three health trackers for a subscription women’s-health platform, as its top contributor.',
      'Built the reports backend for a study-abroad CRM used by 82 staff, with data access scoped for 8+ roles.',
      'Owned leave management, backend and frontend, in an HR portal used by three organisations.',
      'Got blocked login emails working again in production by moving them to Microsoft Graph (OAuth 2.0) with the client’s IT team.',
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
      'Built REST APIs with Django REST Framework and MySQL for an event platform and a student management system.',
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
