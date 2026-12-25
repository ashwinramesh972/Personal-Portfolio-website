import {
  SiPython, SiFlask, SiMysql, SiRedis, SiStripe, SiFirebase, SiReact, SiMui,
  SiJavascript, SiDocker, SiNginx, SiLinux, SiGit, SiPostman, SiDjango, SiJsonwebtokens,
  SiSqlalchemy, SiPandas, SiGithubactions, SiPostgresql, SiCelery, SiPytest,
} from 'react-icons/si'
import { FaAws, FaMicrosoft } from 'react-icons/fa'
import { TbApi, TbShieldLock, TbClockPlay, TbTestPipe, TbDatabaseExport } from 'react-icons/tb'

// Grouped like the resume: backend first.
export const skillGroups = [
  {
    title: 'Backend',
    items: [
      { name: 'Python', icon: SiPython },
      { name: 'Flask', icon: SiFlask },
      { name: 'SQLAlchemy', icon: SiSqlalchemy },
      { name: 'REST APIs', icon: TbApi },
      { name: 'JWT', icon: SiJsonwebtokens },
      { name: 'RBAC', icon: TbShieldLock },
      { name: 'Celery', icon: SiCelery },
      { name: 'APScheduler', icon: TbClockPlay },
      { name: 'Django / DRF', icon: SiDjango },
    ],
  },
  {
    title: 'Data',
    items: [
      { name: 'MySQL', icon: SiMysql },
      { name: 'PostgreSQL', icon: SiPostgresql },
      { name: 'Redis', icon: SiRedis },
      { name: 'pandas', icon: SiPandas },
      { name: 'Data migration', icon: TbDatabaseExport },
    ],
  },
  {
    title: 'Integrations',
    items: [
      { name: 'Stripe', icon: SiStripe },
      { name: 'Microsoft Graph', icon: FaMicrosoft },
      { name: 'Firebase (FCM)', icon: SiFirebase },
      { name: 'AWS S3', icon: FaAws },
    ],
  },
  {
    title: 'Frontend',
    items: [
      { name: 'React', icon: SiReact },
      { name: 'JavaScript', icon: SiJavascript },
      { name: 'MUI', icon: SiMui },
    ],
  },
  {
    title: 'DevOps & Testing',
    items: [
      { name: 'Docker', icon: SiDocker },
      { name: 'AWS EC2', icon: FaAws },
      { name: 'Nginx', icon: SiNginx },
      { name: 'Linux', icon: SiLinux },
      { name: 'Git', icon: SiGit },
      { name: 'GitHub Actions', icon: SiGithubactions },
      { name: 'Postman', icon: SiPostman },
      { name: 'pytest', icon: SiPytest },
      { name: 'E2E tests', icon: TbTestPipe },
    ],
  },
]
