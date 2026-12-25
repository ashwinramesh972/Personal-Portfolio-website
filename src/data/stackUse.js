import { caseStudies, moreClientWork } from './caseStudies'
import { projects } from './projects'

// Same skill, written differently in the stacks and in the skills list.
const SAME = { 'MS Graph': 'Microsoft Graph', nginx: 'Nginx', DRF: 'Django / DRF', Django: 'Django / DRF' }
// Skills that always come with another one.
const IMPLIES = { Flask: ['Python', 'REST APIs'], pandas: ['Python'], React: ['JavaScript'] }

const skillsOf = (stack) => new Set(stack.flatMap((name) => [SAME[name] ?? name, ...(IMPLIES[name] ?? [])]))

// Every system with the skills it uses, client work first.
export const systems = [...caseStudies, moreClientWork, ...projects].map(({ name, stack }) => ({ name, skills: skillsOf(stack) }))
export const stackPrompt = 'Pick a system to see what it is made of'
