# Ashwin P — Portfolio

Personal portfolio site. React + Vite + Tailwind CSS + Framer Motion. Static: no backend.

Design based on rafaelamaral.dev (layout, dark glow, pill nav, Work/Education tabs), with tedawf.com's
"backend by profession" tone and thegr8binil.me's metric-led case-study cards.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the build
```

## Edit content

All text lives in `src/data/` — you shouldn't need to touch components to update the site.

| File | What it holds |
|---|---|
| `profile.js` | Name, role, tagline, intro, email, GitHub, LinkedIn, resume path, nav links |
| `experience.js` | Work and Education timeline |
| `caseStudies.js` | Aura, Uniwatcher, Clarity360 cards (headline metric + highlights) |
| `projects.js` | Personal project cards (Evenza, FitOS, DevShorts, Voice Assistant). Set `github: null` to hide a link |
| `projectDetails.js` | Case-study pages at `/projects/<slug>` (Evenza, FitOS) |
| `skills.js` | Tech stack groups and icons |

Rule: only put claims here that are in the verified resume notes (`ashwin_work/resume`).

## Assets (`public/`)

- `photo.jpg` — **add your photo here** (square, ~400×400). Until then the hero shows "AP".
- `Ashwin_P_Resume.pdf` — the Resume button. Replace it when the resume changes.
- `devshorts-dashboard.webp` — DevShorts project image.
- `og-image.jpg` — link preview for LinkedIn / WhatsApp. Regenerate after adding the photo
  (screenshot the hero at 1200×630).
- `favicon.svg`

## Structure

```
src/
  data/          content (see above)
  components/    Navbar, Hero, Experience, CaseStudies, Projects, TechStack, Contact (+ Footer)
  components/ui/ Reveal, Section, SectionHeading, Chip, Card, IconLink
  hooks/         useActiveSection (highlights the current section in the nav)
```

## Deploy (Vercel)

1. Push this folder to a new GitHub repo (e.g. `ashwinramesh972/portfolio`).
2. On vercel.com → Add New Project → import the repo. Vercel detects Vite
   (build `npm run build`, output `dist`). Deploy.
3. Every push to `main` redeploys automatically.
4. Optional: buy a domain (e.g. `ashwinp.dev`) and add it under Project → Settings → Domains.

## Before going live — checklist

- [ ] Add `public/photo.jpg`
- [ ] Make sure the DevShorts GitHub repo is public (the card links to it)
- [ ] Add the notification-service GitHub link in `src/data/projects.js` (or remove the card)
- [ ] Regenerate `og-image.jpg` with your photo
- [ ] Check it on your phone

## Phase 2

- "Ask Ashwin" AI chat — separate Python (Flask / FastAPI) service with an LLM + retrieval over the resume notes
- Blog
