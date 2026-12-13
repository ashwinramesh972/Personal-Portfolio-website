import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Experience from './components/Experience'
import CaseStudies from './components/CaseStudies'
import Projects from './components/Projects'
import TechStack from './components/TechStack'
import { Contact, Footer } from './components/Contact'

export default function App() {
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
