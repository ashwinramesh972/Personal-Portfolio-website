// The walk from college to now. Facts and dates match the resume and src/data/experience.js.
// The order here is the order along the road (src/components/journey/world/route.js).
export const stages = [
  {
    id: 'start',
    short: 'Start',
    when: '2018 to now',
    title: 'The walk so far',
    text: 'A physics degree, three years aiming for the army, then software.',
  },
  {
    id: 'university',
    short: 'University',
    when: '2018 – 2021',
    title: 'Kannur University',
    text: 'B.Sc. Physics, 72.28%.',
  },
  {
    id: 'training',
    short: 'CDS',
    when: '2021 – 2024',
    title: 'My first ambition',
    text: 'I wanted to be an Indian Army officer and spent three years preparing for the CDS exam. In 2024 I chose software, and brought that discipline with me.',
  },
  {
    id: 'quest',
    short: 'Quest',
    when: 'Oct 2024 – Jul 2025',
    title: 'Quest Innovative Solutions',
    text: 'Python full stack trainee in a team of five: REST APIs with Django and MySQL, code reviews and sprints.',
  },
  {
    id: 'echoapps',
    short: 'EchoApps360',
    when: 'Jul 2025 – now',
    title: 'EchoApps360',
    text: 'Software developer, remote. Billing, reports and leave management, running for real clients.',
  },
  {
    id: 'now',
    short: 'Now',
    when: 'Building now',
    title: 'An MCP server',
    text: 'It lets an AI assistant search application logs. Read-only: it can look, but never change anything.',
  },
  {
    id: 'future',
    short: 'In 5 years',
    when: 'In five years',
    title: 'Who I want to become',
    text: 'An exceptional backend and AI engineer who designs complex systems, solves hard problems and builds products that make a real difference in people’s lives.',
    // Set apart below the text. The people on the hill show the same thought.
    closing: 'Someone people can rely on, and better than the person I was yesterday.',
  },
]

// The way in, shown under Experience on the home page.
export const journeyLink = {
  title: 'See how I got here',
  text: 'A one-minute 3D walk, from my physics degree to who I want to become.',
}

// Words written on buildings, on the road and on the big screen at the end.
export const signs = {
  university: 'KANNUR UNIVERSITY',
  quest: ['QUEST', 'INNOVATIVE SOLUTIONS'],
  clients: ['Aura', 'Uniwatcher', 'Clarity360', 'Young London'],
  years: ['2018', '2021', '2024', '2025'],
  now: 'Now',
  future: 'In 5 years',
}

// What the screen on the desk plays: a question, the tool call, and what comes back. Made-up sample data.
export const screen = {
  title: 'MCP server: search_logs',
  ask: 'Why did checkout fail for user 42?',
  call: 'search_logs(user_id=42, level="ERROR")',
  found: ['10:42:07  ERROR  /checkout', 'payment timed out after 30 s'],
  summary: '1 match in 21 lines',
  // Shown just before the picture moves on to the last place
  question: ['Where do you want to be', 'in five years?'],
}
