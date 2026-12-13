# Ashwin P · Portfolio

My personal site: **[ashwin-p.vercel.app](https://ashwin-p.vercel.app)**

I'm a Python backend developer (Flask, PostgreSQL, REST APIs). This site covers my work at EchoApps360, my personal projects, and detailed case studies for [Evenza](https://ashwin-p.vercel.app/projects/evenza) and [FitOS](https://ashwin-p.vercel.app/projects/fitos).

## Built with

React 19 · Vite · Tailwind CSS v4 · Framer Motion · lucide-react · deployed on Vercel

It's a static site with no backend. A few choices worth pointing out:

- **Content is data-driven.** Every piece of text (experience, projects, case studies, skills) lives in `src/data/`, and the components only render it, so updating the site means editing data, not JSX.
- **Case-study pages use a small custom router** (`src/hooks/useRoute.jsx`, built on the History API) instead of React Router, which keeps the bundle small for a site with two kinds of page. `vercel.json` rewrites `/projects/:slug` to `index.html` so direct links work.
- **Link previews:** absolute Open Graph image and no canonical/`og:url` override, so LinkedIn and WhatsApp show the right page when a case-study link is shared.

## Structure

```
src/
  data/          content: profile, experience, work case studies, projects, project details, skills
  components/    Navbar, Hero, Experience, CaseStudies, Projects, CaseStudyPage, TechStack, Contact
  components/ui/ shared pieces (Section, Card, Chip, Reveal…)
  hooks/         useActiveSection (nav highlight), useRoute (case-study routing)
public/          photo, resume PDF, project previews, company logos, og-image
```

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
```

## Coming next

- **Ask Ashwin:** an AI chat that answers questions about my work, backed by a small Python service with retrieval
- A blog

## Contact

[LinkedIn](https://www.linkedin.com/in/ashwin-p-972000-ash/) · [GitHub](https://github.com/ashwinramesh972) · ashwinramesh972@gmail.com
