import { lazy, Suspense } from 'react'
import { MotionConfig } from 'framer-motion'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Experience from './components/Experience'
import CaseStudies from './components/CaseStudies'
import RequestLine from './components/RequestLine'
import Projects from './components/Projects'
import TechStack from './components/TechStack'
import CaseStudyPage from './components/CaseStudyPage'
import { Contact, Footer } from './components/Contact'
import { useRoute } from './hooks/useRoute'

// The 3D walk is downloaded only when someone opens it.
const JourneyPage = lazy(() => import('./components/journey/JourneyPage'))

export default function App() {
  const route = useRoute()

  if (route.page === 'project') return <CaseStudyPage slug={route.slug} />

  if (route.page === 'journey') {
    return (
      <Suspense fallback={<main className="min-h-svh" aria-busy="true" />}>
        <JourneyPage />
      </Suspense>
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <Navbar />
      <main className="relative isolate">
        <RequestLine />
        <Hero />
        <Experience />
        <CaseStudies />
        <Projects />
        <TechStack />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  )
}
