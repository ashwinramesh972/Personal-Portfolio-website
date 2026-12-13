import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Experience from './components/Experience'
import CaseStudies from './components/CaseStudies'
import Projects from './components/Projects'
import TechStack from './components/TechStack'
import CaseStudyPage from './components/CaseStudyPage'
import { Contact, Footer } from './components/Contact'
import { useRoute } from './hooks/useRoute'

export default function App() {
  const route = useRoute()

  if (route.page === 'project') return <CaseStudyPage slug={route.slug} />

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Experience />
        <CaseStudies />
        <Projects />
        <TechStack />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
